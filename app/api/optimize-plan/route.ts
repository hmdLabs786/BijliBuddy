import { NextResponse } from "next/server";
import { z } from "zod";
import { estimateMonthlyBill } from "@/lib/tariff-engine";
import {
  checkRateLimit,
  getClientIp,
  getCorsHeaders,
  UTILITY_CODES,
} from "@/lib/validation";

export const runtime = "nodejs";

const GEMINI_TIMEOUT_MS = 14_000;

const OptimizeRequestSchema = z.object({
  utility: z.enum(UTILITY_CODES).default("KE"),
  appliances: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(80),
        watts: z.number().finite().min(0).max(25_000),
        qty: z.number().finite().min(0).max(50),
        hoursPerDay: z.number().finite().min(0).max(24),
        enabled: z.boolean().default(true),
      })
    )
    .max(40),
  targetSavingsPkr: z.number().finite().min(0).max(500_000).optional(),
});

interface PlanStep {
  title: string;
  impactPkr: number;
  tip: string;
}

const PlanResponseSchema = z.object({
  headline: z.string().trim().min(1).max(160),
  steps: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(120),
        impactPkr: z.number().finite().min(0).max(500_000),
        tip: z.string().trim().min(1).max(240),
      })
    )
    .min(1)
    .max(3),
});

function buildDeterministicPlan(
  utility: z.infer<typeof OptimizeRequestSchema>["utility"],
  appliances: z.infer<typeof OptimizeRequestSchema>["appliances"]
): { headline: string; steps: PlanStep[] } {
  const active = appliances.filter((a) => a.enabled && a.qty > 0 && a.hoursPerDay > 0);
  const totalUnits = Math.round(
    active.reduce((s, a) => s + (a.watts * a.qty * a.hoursPerDay * 30) / 1000, 0)
  );
  const currentBill = estimateMonthlyBill(totalUnits, { utility }).totalPayableWithinDueDate;

  const ranked = active
    .map((a) => {
      const cutHrs = a.hoursPerDay >= 2 ? 1 : 0.5;
      const savedKwh = Math.round((a.watts * a.qty * cutHrs * 30) / 1000);
      const reducedBill = estimateMonthlyBill(Math.max(0, totalUnits - savedKwh), {
        utility,
      }).totalPayableWithinDueDate;
      return {
        name: a.name,
        cutHrs,
        savedKwh,
        impactPkr: Math.max(0, currentBill - reducedBill),
      };
    })
    .sort((a, b) => b.impactPkr - a.impactPkr)
    .slice(0, 3);

  const steps: PlanStep[] = ranked.map((r) => ({
    title: `Trim ${r.name} by ${r.cutHrs} hr/day`,
    impactPkr: Math.round(r.impactPkr),
    tip: `Saves roughly ${r.savedKwh} kWh/month on your ${utility} bill.`,
  }));

  if (steps.length === 0) {
    steps.push({
      title: "Add your main home appliances",
      impactPkr: 0,
      tip: "Include AC, fridge, fans, and motor to unlock a custom 3-step savings plan.",
    });
  }

  const totalSaved = steps.reduce((s, st) => s + st.impactPkr, 0);
  return {
    headline:
      totalSaved > 0
        ? `Save ~Rs ${totalSaved.toLocaleString("en-US")}/month with 3 targeted tweaks`
        : "Your custom energy savings plan is ready",
    steps,
  };
}

export async function OPTIONS(req: Request) {
  return new NextResponse(null, { status: 204, headers: getCorsHeaders(req) });
}

export async function POST(req: Request) {
  const cors = getCorsHeaders(req);
  const ip = getClientIp(req);
  const rl = checkRateLimit(`optimize:${ip}`, 20, 60_000);

  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many optimization requests. Please wait a moment." },
      {
        status: 429,
        headers: { ...cors, "Retry-After": String(Math.ceil(rl.resetInMs / 1000)) },
      }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400, headers: cors });
  }

  const parsed = OptimizeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid appliance list payload." },
      { status: 400, headers: cors }
    );
  }

  const { utility, appliances, targetSavingsPkr } = parsed.data;
  const fallback = buildDeterministicPlan(utility, appliances);

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { ...fallback, source: "fallback" },
      { status: 200, headers: cors }
    );
  }

  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const prompt = [
    "You are an energy optimization advisor for Pakistani households.",
    "Given this appliance list and utility, return ONLY valid JSON with a concise 3-step savings plan:",
    '{ "headline": "string", "steps": [{ "title": "string", "impactPkr": number, "tip": "string" }] }',
    `Data: ${JSON.stringify({ utility, targetSavingsPkr: targetSavingsPkr ?? null, appliances })}`,
  ].join("\n\n");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.25,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!res.ok) {
      const errText = (await res.text()).slice(0, 300);
      console.error(`[optimize-plan] Gemini HTTP ${res.status} (${model}):`, errText);
      return NextResponse.json(
        { ...fallback, source: "fallback" },
        { status: 200, headers: cors }
      );
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? "";
    const jsonText = rawText.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
    const validation = PlanResponseSchema.safeParse(JSON.parse(jsonText));

    if (!validation.success) {
      return NextResponse.json(
        { ...fallback, source: "fallback" },
        { status: 200, headers: cors }
      );
    }

    return NextResponse.json(
      { ...validation.data, source: "gemini" },
      { status: 200, headers: cors }
    );
  } catch {
    return NextResponse.json(
      { ...fallback, source: "fallback" },
      { status: 200, headers: cors }
    );
  } finally {
    clearTimeout(timeout);
  }
}
