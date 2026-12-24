import { NextResponse } from "next/server";
import { z } from "zod";
import {
  checkRateLimit,
  EXPLAIN_LANGUAGES,
  type ExplainLanguage,
  getClientIp,
  getCorsHeaders,
  UTILITY_CODES,
} from "@/lib/validation";

export const runtime = "nodejs";

const GEMINI_TIMEOUT_MS = 15_000;

const ChatRequestSchema = z.object({
  message: z.string().trim().min(1).max(600),
  language: z.enum(EXPLAIN_LANGUAGES).default("roman"),
  context: z
    .object({
      utility: z.enum(UTILITY_CODES).default("KE"),
      feeder: z.string().trim().max(80).default("Shaheen"),
      billSummary: z.string().trim().max(400).default(""),
      applianceSummary: z.string().trim().max(400).default(""),
      meterPace: z.string().trim().max(200).default(""),
    })
    .default({
      utility: "KE",
      feeder: "Shaheen",
      billSummary: "",
      applianceSummary: "",
      meterPace: "",
    }),
});

function buildDeterministicReply(
  message: string,
  language: ExplainLanguage,
  utility: string,
  billSummary: string
): string {
  const lower = message.toLowerCase();

  if (lower.includes("motor") || lower.includes("pump") || lower.includes("pani")) {
    if (language === "ur") {
      return "پانی کی موٹر شام 6 سے رات 10 بجے (پیک آورز) کے علاوہ صبح یا دوپہر میں چلائیں۔ موٹر کو صرف 20–30 منٹ چلا کر بند کرنے سے ماہانہ بل میں واضح کمی آتی ہے۔";
    }
    if (language === "en") {
      return "Run your water motor outside Peak Hours (6:00 PM–10:00 PM) — early morning or midday is best. Keeping pump runs to 20–30 minutes prevents unnecessary kWh spikes.";
    }
    return "Paani ki motor Peak Hours (shaam 6 se raat 10) ke bahar chalayein — subah ya dopehar best hai. Motor sirf 20–30 minute chala kar band rakhne se kWh spike rukta hai.";
  }

  if (lower.includes("jump") || lower.includes("slab") || lower.includes("protected") || lower.includes("200")) {
    if (language === "ur") {
      return "پاکستان میں 200 یونٹس سے اوپر جاتے ہی یا پچھلے 6 ماہ میں ایک بھی مہینہ 200 سے زیادہ ہونے پر Protected رعایت ختم ہو جاتی ہے۔ اگلے 6 مہینے 200 یونٹس سے کم رکھ کر یہ رعایت واپس حاصل کی جا سکتی ہے۔";
    }
    if (language === "en") {
      return "In Pakistan, crossing 200 kWh even once in the last 6 months removes your Protected subsidy across the entire bill. Keeping usage at or below 200 kWh for 6 consecutive months restores it.";
    }
    return "Pakistan mein pichle 6 mahino mein ek dafa bhi 200 units cross honay se pooray bill par Protected chhoot khatam ho jati hai. Agle 6 mahine 200 ke andar rahein to sasta rate wapis mil jata hai.";
  }

  if (lower.includes("cut") || lower.includes("save") || lower.includes("bach") || lower.includes("2,500") || lower.includes("2500")) {
    if (language === "ur") {
      return "سب سے تیزی سے بچت کے لیے اے سی روزانہ 1 گھنٹہ کم چلائیں، درجہ حرارت 26°C پر رکھیں اور شام 6–10 بجے استری اور موٹر بند رکھیں۔ اگر بل 25,000 سے زیادہ ہے تو Active Filer بن کر 7.5% ٹیکس بچائیں۔";
    }
    if (language === "en") {
      return "Fastest way to cut Rs 2,000–3,000: trim AC runtime by 1 hour/day, set it to 26°C, and keep irons/motors off during 6–10 PM peak hours. On bills ≥ Rs 25,000, becoming an Active Filer saves 7.5% AIT.";
    }
    return "Jaldi Rs 2,000–3,000 bachane ke liye AC roz 1 ghanta kam aur 26°C par chalayein, aur shaam 6–10 (Peak) mein istari/motor band rakhein. Rs 25,000+ bill par Active Filer ban kar 7.5% tax bhi bachta hai.";
  }

  if (language === "ur") {
    return `${utility} بل خلاصہ: ${billSummary || "تفصیلات تیار ہیں"}۔ بچت کے لیے پیک آورز (6–10 شام) میں بھاری آلات کم چلائیں اور آخری تاریخ سے پہلے ادائیگی کریں۔`;
  }
  if (language === "en") {
    return `Based on your ${utility} profile (${billSummary || "active home"}), focus on trimming peak-hour (6–10 PM) loads, checking your mid-month meter pace, and paying before the due date to avoid the 5%–10% late surcharge.`;
  }
  return `Aap ke ${utility} profile (${billSummary || "active home"}) ke mutabiq sab se pehle 6–10 PM peak time mein bhari appliances kam karein, mid-month meter check karein, aur due date se pehle bill jama karwayein.`;
}

export async function OPTIONS(req: Request) {
  return new NextResponse(null, { status: 204, headers: getCorsHeaders(req) });
}

export async function POST(req: Request) {
  const cors = getCorsHeaders(req);
  const ip = getClientIp(req);
  const rl = checkRateLimit(`chat:${ip}`, 25, 60_000);

  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many chat requests. Please wait a moment." },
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

  const parsed = ChatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a valid question (1–600 characters)." },
      { status: 400, headers: cors }
    );
  }

  const { message, language, context } = parsed.data;
  const fallback = buildDeterministicReply(
    message,
    language,
    context.utility,
    context.billSummary
  );

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { reply: fallback, language, source: "fallback" },
      { status: 200, headers: cors }
    );
  }

  const langRule =
    language === "ur"
      ? "Reply strictly in simple, polite Urdu script."
      : language === "en"
        ? "Reply in concise, warm plain-spoken English."
        : "Reply in natural, friendly Roman Urdu (everyday Pakistani style).";

  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const prompt = [
    "You are Bijli AI, a helpful Karachi/Pakistan electricity assistant inside the Bijli Buddy app.",
    langRule,
    "STRICT DOMAIN GUARDRAIL: You may ONLY answer questions about Pakistani electricity bills, K-Electric/DISCO tariffs, NEPRA slabs, the Protected 200-unit rule, load-shedding, electricity meters, solar ROI, home appliances, energy saving, Active Filer 7.5% AIT, or using Bijli Buddy.",
    "If the user asks about ANY off-topic subject (such as history, politics, Quaid-e-Azam, sports, coding, recipes, movies, math homework, or general trivia), DO NOT answer it. Instead politely say in the user's selected language that Bijli Buddy only helps with electricity bills, load-shedding, and energy saving.",
    "Keep replies concise (2–4 sentences) and practical.",
    `User Context: ${JSON.stringify(context)}`,
    `User Question: ${message}`,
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
        generationConfig: { temperature: 0.35, maxOutputTokens: 260 },
      }),
    });

    if (!res.ok) {
      const errText = (await res.text()).slice(0, 300);
      console.error(`[chat] Gemini HTTP ${res.status} (${model}):`, errText);
      return NextResponse.json(
        { reply: fallback, language, source: "fallback" },
        { status: 200, headers: cors }
      );
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!reply) {
      return NextResponse.json(
        { reply: fallback, language, source: "fallback" },
        { status: 200, headers: cors }
      );
    }

    return NextResponse.json(
      { reply, language, source: "gemini" },
      { status: 200, headers: cors }
    );
  } catch {
    return NextResponse.json(
      { reply: fallback, language, source: "fallback" },
      { status: 200, headers: cors }
    );
  } finally {
    clearTimeout(timeout);
  }
}
