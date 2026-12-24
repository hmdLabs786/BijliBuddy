import type { AuditResult, ScannedBillData } from "./tariff-engine";
import type { ExplainLanguage } from "./validation";

function getApiBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/+$/, "");
}

export function apiUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${getApiBaseUrl()}${normalized}`;
}

export interface ScanBillResponse {
  scanned: ScannedBillData;
  audit: AuditResult;
  meta: { zeroStorage: boolean };
}

export async function postScanBill(file: File): Promise<ScanBillResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(apiUrl("/api/scan-bill"), {
    method: "POST",
    body: formData,
  });

  const payload = (await res.json()) as ScanBillResponse & { error?: string };
  if (!res.ok) {
    throw new Error(payload.error || "Unable to scan bill right now.");
  }
  return payload;
}

export interface ScanMeterResponse {
  reading_kwh: number;
  confidence: "high" | "medium" | "low";
  note: string;
  meta: { zeroStorage: boolean };
}

export async function postScanMeter(file: File): Promise<ScanMeterResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(apiUrl("/api/scan-meter"), {
    method: "POST",
    body: formData,
  });

  const payload = (await res.json()) as ScanMeterResponse & { error?: string };
  if (!res.ok) {
    throw new Error(payload.error || "Unable to read meter photo right now.");
  }
  return payload;
}

export interface ExplainResponse {
  explanation: string;
  language: ExplainLanguage;
  source: "gemini" | "fallback";
}

export async function postExplainAudit(
  audit: AuditResult,
  language: ExplainLanguage
): Promise<ExplainResponse> {
  const res = await fetch(apiUrl("/api/explain"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      language,
      audit: {
        utility: audit.utility,
        unitsConsumed: audit.unitsConsumed,
        categoryExpected: audit.categoryExpected,
        isProtectedEligible: audit.isProtectedEligible,
        protectedBrokenByUnits: audit.protectedBrokenByUnits,
        printedTotalWithinDueDate: audit.printedTotalWithinDueDate,
        printedLineSum: audit.printedLineSum,
        printedReconciliationDiff: audit.printedReconciliationDiff,
        activeFilerSavingsPkr: audit.activeFilerSavingsPkr,
        flags: audit.flags,
        discrepancies: audit.discrepancies,
      },
    }),
  });

  const payload = (await res.json()) as ExplainResponse & { error?: string };
  if (!res.ok) {
    throw new Error(payload.error || "Unable to generate explanation right now.");
  }
  return payload;
}

export interface ChatResponse {
  reply: string;
  language: ExplainLanguage;
  source: "gemini" | "fallback";
}

export async function postChat(payload: {
  message: string;
  language: ExplainLanguage;
  context: {
    utility: string;
    feeder: string;
    billSummary: string;
    applianceSummary: string;
    meterPace: string;
  };
}): Promise<ChatResponse> {
  const res = await fetch(apiUrl("/api/chat"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = (await res.json()) as ChatResponse & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || "Unable to reach Bijli AI right now.");
  }
  return data;
}

export interface OptimizePlanStep {
  title: string;
  impactPkr: number;
  tip: string;
}

export interface OptimizePlanResponse {
  headline: string;
  steps: OptimizePlanStep[];
  source: "gemini" | "fallback";
}

export async function postOptimizePlan(payload: {
  utility: string;
  appliances: Array<{
    name: string;
    watts: number;
    qty: number;
    hoursPerDay: number;
    enabled: boolean;
  }>;
  targetSavingsPkr?: number;
}): Promise<OptimizePlanResponse> {
  const res = await fetch(apiUrl("/api/optimize-plan"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = (await res.json()) as OptimizePlanResponse & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || "Unable to generate savings plan right now.");
  }
  return data;
}

export function speakText(text: string, language: ExplainLanguage): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === "ur" ? "ur-PK" : "en-PK";
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}
