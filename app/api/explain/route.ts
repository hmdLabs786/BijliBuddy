import { NextResponse } from "next/server";
import {
  checkRateLimit,
  type ExplainAuditPayload,
  type ExplainLanguage,
  ExplainRequestSchema,
  getClientIp,
  getCorsHeaders,
} from "@/lib/validation";

export const runtime = "nodejs";

const GEMINI_TIMEOUT_MS = 12_000;

function buildFallbackExplanation(
  audit: ExplainAuditPayload,
  language: ExplainLanguage
): string {
  const totalStr = `Rs ${Math.round(audit.printedTotalWithinDueDate).toLocaleString("en-US")}`;
  const units = Math.round(audit.unitsConsumed);
  const spike = audit.protectedBrokenByUnits;
  const filerSavings = Math.round(audit.activeFilerSavingsPkr);

  if (language === "ur") {
    const parts: string[] = [
      `آپ کا ${audit.utility} بل ${units} یونٹس پر ${totalStr} ہے۔`,
    ];
    if (!audit.isProtectedEligible && units <= 200 && spike) {
      parts.push(
        `اس مہینے یونٹس 200 سے کم ہونے کے باوجود پچھلے مہینوں میں ${spike} یونٹس استعمال ہونے کی وجہ سے Protected رعایت ختم ہو گئی ہے۔`
      );
    } else if (audit.isProtectedEligible) {
      parts.push("آپ ابھی Protected کیٹیگری میں محفوظ ہیں، 200 یونٹس کے اندر رہیں۔");
    }
    if (filerSavings > 0) {
      parts.push(
        `اگر آپ Active Filer بن جائیں تو 7.5% ایڈوانس انکم ٹیکس میں تقریباً Rs ${filerSavings.toLocaleString("en-US")} بچ سکتے ہیں۔`
      );
    } else {
      parts.push("پیک آورز (شام) میں بھاری آلات کم چلا کر اگلے مہینے کا بل کم رکھیں۔");
    }
    return parts.join(" ");
  }

  if (language === "en") {
    const parts: string[] = [
      `Your ${audit.utility} bill is ${totalStr} for ${units} kWh (${audit.categoryExpected} tier).`,
    ];
    if (!audit.isProtectedEligible && units <= 200 && spike) {
      parts.push(
        `Even though this month stayed under 200 kWh, a previous spike of ${spike} kWh removed your Protected discount for 6 months.`
      );
    } else if (audit.isProtectedEligible) {
      parts.push(
        "Good news — you are in the Protected category. Keep usage at or below 200 kWh to stay protected."
      );
    }
    if (filerSavings > 0) {
      parts.push(
        `Becoming an Active Filer can save around Rs ${filerSavings.toLocaleString("en-US")} in 7.5% Advance Income Tax on this bill.`
      );
    } else {
      parts.push(
        "Paying before the due date avoids the 5%–10% late payment surcharge."
      );
    }
    return parts.join(" ");
  }

  // Default: Roman Urdu
  const parts: string[] = [
    `Aap ka ${audit.utility} bill ${units} units par ${totalStr} aya hai.`,
  ];
  if (!audit.isProtectedEligible && units <= 200 && spike) {
    parts.push(
      `Is mahine units 200 se kam hain, lekin pichle 6 mahino mein ek dafa ${spike} units hone ki wajah se Protected chhoot toot gayi thi.`
    );
  } else if (audit.isProtectedEligible) {
    parts.push(
      "Aap abhi Protected category mein safe hain — koshish karein har mahine 200 units ke andar rahein."
    );
  }
  if (filerSavings > 0) {
    parts.push(
      `Active Filer ban kar aap 7.5% Advance Income Tax mein taqreeban Rs ${filerSavings.toLocaleString("en-US")} bacha sakte hain.`
    );
  } else {
    parts.push(
      "Due date se pehle bill jama karwa kar 5% se 10% late surcharge se bach jayein."
    );
  }
  return parts.join(" ");
}

function languageInstruction(language: ExplainLanguage): string {
  if (language === "ur") {
    return "Respond in simple, polite Urdu script (easy for elders to read).";
  }
  if (language === "en") {
    return "Respond in warm, plain-spoken English (easy for non-technical readers).";
  }
  return "Respond in simple, warm Roman Urdu (everyday Pakistani phrasing, easy for elders).";
}

export async function OPTIONS(req: Request) {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(req),
  });
}

export async function POST(req: Request) {
  const cors = getCorsHeaders(req);
  const ip = getClientIp(req);
  const rl = checkRateLimit(`explain:${ip}`, 30, 60_000);

  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment and try again." },
      {
        status: 429,
        headers: {
          ...cors,
          "Retry-After": String(Math.ceil(rl.resetInMs / 1000)),
        },
      }
    );
  }

  let parsedBody: unknown;
  try {
    parsedBody = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body." },
      { status: 400, headers: cors }
    );
  }

  const validation = ExplainRequestSchema.safeParse(parsedBody);
  if (!validation.success) {
    return NextResponse.json(
      { error: "Invalid explain request payload." },
      { status: 400, headers: cors }
    );
  }

  const { audit, language } = validation.data;
  const fallback = buildFallbackExplanation(audit, language);

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { explanation: fallback, language, source: "fallback" },
      { status: 200, headers: cors }
    );
  }

  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const prompt = [
    "You are Bijli Buddy, a calm and caring electricity bill helper in Pakistan.",
    languageInstruction(language),
    "Write ONLY 2 to 4 short sentences explaining why the bill looks this way and one practical tip to save money.",
    "Do NOT invent numbers or perform new math. Use only the provided audit JSON:",
    JSON.stringify({
      utility: audit.utility,
      unitsConsumed: audit.unitsConsumed,
      categoryExpected: audit.categoryExpected,
      isProtectedEligible: audit.isProtectedEligible,
      protectedBrokenByUnits: audit.protectedBrokenByUnits ?? null,
      printedTotalWithinDueDate: audit.printedTotalWithinDueDate,
      activeFilerSavingsPkr: audit.activeFilerSavingsPkr,
      flags: audit.flags.slice(0, 4),
    }),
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
          temperature: 0.3,
          maxOutputTokens: 220,
        },
      }),
    });

    if (!res.ok) {
      const errText = (await res.text()).slice(0, 300);
      console.error(`[explain] Gemini HTTP ${res.status} (${model}):`, errText);
      return NextResponse.json(
        { explanation: fallback, language, source: "fallback" },
        { status: 200, headers: cors }
      );
    }

    const data = (await res.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{ text?: string }>;
        };
      }>;
    };

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!text) {
      return NextResponse.json(
        { explanation: fallback, language, source: "fallback" },
        { status: 200, headers: cors }
      );
    }

    return NextResponse.json(
      { explanation: text, language, source: "gemini" },
      { status: 200, headers: cors }
    );
  } catch {
    return NextResponse.json(
      { explanation: fallback, language, source: "fallback" },
      { status: 200, headers: cors }
    );
  } finally {
    clearTimeout(timeout);
  }
}
