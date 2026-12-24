import { z } from "zod";
import type { ScannedBillData } from "./tariff-engine";

export const UTILITY_CODES = [
  "KE",
  "LESCO",
  "IESCO",
  "MEPCO",
  "HESCO",
  "SEPCO",
  "PESCO",
] as const;

export const FILER_STATUSES = ["ACTIVE", "NON_FILER", "UNKNOWN"] as const;

export const EXPLAIN_LANGUAGES = ["en", "roman", "ur"] as const;
export type ExplainLanguage = (typeof EXPLAIN_LANGUAGES)[number];

const finiteNumber = z.number().finite();
const nullableFiniteNumber = z.number().finite().nullable().default(null);

const RawPrintedChargesSchema = z
  .object({
    base_energy_charge: nullableFiniteNumber,
    fixed_charge: nullableFiniteNumber,
    fca_or_ffca: nullableFiniteNumber,
    qta: nullableFiniteNumber,
    electricity_duty: nullableFiniteNumber,
    gst: nullableFiniteNumber,
    ptv_fee: nullableFiniteNumber,
    muct_kmc: nullableFiniteNumber,
    advance_income_tax: nullableFiniteNumber,
    fc_surcharge: nullableFiniteNumber,
    previous_dues: nullableFiniteNumber,
    late_payment_surcharge_5: nullableFiniteNumber,
    late_payment_surcharge_10: nullableFiniteNumber,
    lps_5_percent: z.number().finite().nullable().optional(),
    lps_10_percent: z.number().finite().nullable().optional(),
    total_payable_within_due_date: finiteNumber.min(0).max(50_000_000),
    total_payable_after_due_date: nullableFiniteNumber,
  })
  .transform((p) => ({
    base_energy_charge: p.base_energy_charge,
    fixed_charge: p.fixed_charge,
    fca_or_ffca: p.fca_or_ffca,
    qta: p.qta,
    electricity_duty: p.electricity_duty,
    gst: p.gst,
    ptv_fee: p.ptv_fee,
    muct_kmc: p.muct_kmc,
    advance_income_tax: p.advance_income_tax,
    fc_surcharge: p.fc_surcharge,
    previous_dues: p.previous_dues,
    late_payment_surcharge_5:
      p.late_payment_surcharge_5 ?? p.lps_5_percent ?? null,
    late_payment_surcharge_10:
      p.late_payment_surcharge_10 ?? p.lps_10_percent ?? null,
    total_payable_within_due_date: p.total_payable_within_due_date,
    total_payable_after_due_date: p.total_payable_after_due_date,
  }));

export const ScannedBillSchema: z.ZodType<ScannedBillData> = z.object({
  utility: z.enum(UTILITY_CODES).default("KE"),
  consumer_name_masked: z
    .string()
    .nullable()
    .optional()
    .transform((v) => (v && v.trim() ? v.trim().slice(0, 60) : "****")),
  account_number_last4: z
    .string()
    .nullable()
    .optional()
    .transform((val) => (val ? val.replace(/\D/g, "").slice(-4) : "") || "0000"),
  feeder_name: z
    .string()
    .nullable()
    .optional()
    .transform((v) => (v && v.trim() ? v.trim().slice(0, 80) : "Unknown")),
  tariff_category: z
    .string()
    .nullable()
    .optional()
    .transform((v) => (v && v.trim() ? v.trim().slice(0, 60) : "Residential A1-R")),
  sanctioned_load_kw: z
    .number()
    .finite()
    .min(0)
    .max(500)
    .nullable()
    .optional()
    .transform((v) => v ?? 1),
  billing_month: z
    .string()
    .nullable()
    .optional()
    .transform((v) => (v && v.trim() ? v.trim().slice(0, 40) : "Unknown")),
  due_date: z
    .string()
    .nullable()
    .optional()
    .transform((v) => (v && v.trim() ? v.trim().slice(0, 40) : "Unknown")),
  previous_reading: z
    .number()
    .finite()
    .min(0)
    .max(10_000_000)
    .nullable()
    .optional()
    .transform((v) => v ?? 0),
  current_reading: z
    .number()
    .finite()
    .min(0)
    .max(10_000_000)
    .nullable()
    .optional()
    .transform((v) => v ?? 0),
  units_consumed_kwh: finiteNumber.min(0).max(50_000),
  is_protected_printed: z
    .boolean()
    .nullable()
    .optional()
    .transform((v) => Boolean(v)),
  previous_6_months_units: z
    .array(finiteNumber.min(0).max(50_000))
    .max(12)
    .nullable()
    .optional()
    .transform((v) => v ?? []),
  printed_charges: RawPrintedChargesSchema,
  filer_status_printed: z
    .enum(FILER_STATUSES)
    .nullable()
    .optional()
    .transform((v) => v ?? "UNKNOWN"),
});

export const ExplainAuditPayloadSchema = z.object({
  utility: z.enum(UTILITY_CODES).default("KE"),
  unitsConsumed: finiteNumber.min(0).max(50_000),
  categoryExpected: z.enum(["lifeline", "protected", "unprotected"]),
  isProtectedEligible: z.boolean(),
  protectedBrokenByUnits: finiteNumber.min(0).max(50_000).nullable().optional(),
  printedTotalWithinDueDate: finiteNumber.min(0).max(50_000_000),
  printedLineSum: finiteNumber.optional(),
  printedReconciliationDiff: finiteNumber.optional(),
  activeFilerSavingsPkr: finiteNumber.min(0).max(50_000_000).default(0),
  flags: z.array(z.string().max(400)).max(20).default([]),
  discrepancies: z
    .array(
      z.object({
        field: z.string().max(80),
        label: z.string().max(120),
        printedPkr: finiteNumber,
        expectedPkr: finiteNumber,
        diffPkr: finiteNumber,
      })
    )
    .max(20)
    .default([]),
});

export const ExplainRequestSchema = z.object({
  audit: ExplainAuditPayloadSchema,
  language: z.enum(EXPLAIN_LANGUAGES).default("roman"),
});

export type ExplainAuditPayload = z.infer<typeof ExplainAuditPayloadSchema>;
export type ExplainRequest = z.infer<typeof ExplainRequestSchema>;

// --- In-memory sliding-window IP rate limiter ---

const rateBuckets = new Map<string, number[]>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetInMs: number;
}

export function checkRateLimit(
  ip: string,
  limit = 20,
  windowMs = 60_000
): RateLimitResult {
  const now = Date.now();
  const windowStart = now - windowMs;
  const key = ip || "unknown";

  const existing = rateBuckets.get(key) ?? [];
  const active = existing.filter((ts) => ts > windowStart);

  if (active.length >= limit) {
    const oldest = active[0] ?? now;
    const resetInMs = Math.max(0, oldest + windowMs - now);
    rateBuckets.set(key, active);
    return { allowed: false, remaining: 0, resetInMs };
  }

  active.push(now);
  rateBuckets.set(key, active);

  // Light opportunistic cleanup so the map stays bounded in long-lived processes
  if (rateBuckets.size > 500) {
    for (const [bucketKey, timestamps] of rateBuckets.entries()) {
      const fresh = timestamps.filter((ts) => ts > windowStart);
      if (fresh.length === 0) {
        rateBuckets.delete(bucketKey);
      } else {
        rateBuckets.set(bucketKey, fresh);
      }
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, limit - active.length),
    resetInMs: windowMs,
  };
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

// --- Safe CORS headers for web + Capacitor Android APK origins ---

export function getCorsHeaders(req?: Request): Record<string, string> {
  const origin = req?.headers.get("origin") ?? "*";
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}
