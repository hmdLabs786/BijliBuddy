export type UtilityCode =
  | "KE"
  | "LESCO"
  | "IESCO"
  | "MEPCO"
  | "HESCO"
  | "SEPCO"
  | "PESCO";

export type TariffTierCategory = "lifeline" | "protected" | "unprotected";

export type FilerStatus = "ACTIVE" | "NON_FILER" | "UNKNOWN";

export interface PrintedCharges {
  base_energy_charge: number | null;
  fixed_charge: number | null;
  fca_or_ffca: number | null;
  qta: number | null;
  electricity_duty: number | null;
  gst: number | null;
  ptv_fee: number | null;
  muct_kmc: number | null;
  advance_income_tax: number | null;
  fc_surcharge: number | null;
  previous_dues: number | null;
  late_payment_surcharge_5: number | null;
  late_payment_surcharge_10: number | null;
  total_payable_within_due_date: number;
  total_payable_after_due_date: number | null;
}

export interface ScannedBillData {
  utility: UtilityCode;
  consumer_name_masked: string;
  account_number_last4: string;
  feeder_name: string;
  tariff_category: string;
  sanctioned_load_kw: number;
  billing_month: string;
  due_date: string;
  previous_reading: number;
  current_reading: number;
  units_consumed_kwh: number;
  is_protected_printed: boolean;
  previous_6_months_units: number[];
  printed_charges: PrintedCharges;
  filer_status_printed: FilerStatus;
}

export interface SlabBreakdownLine {
  label: string;
  fromUnit: number;
  toUnit: number | null;
  units: number;
  ratePkr: number;
  amountPkr: number;
}

export interface EstimateBillOptions {
  utility?: UtilityCode;
  previousSixMonthsUnits?: number[];
  category?: TariffTierCategory;
  filerStatus?: FilerStatus;
  fcSurchargeRate?: number;
  fcaRate?: number;
  fcaAmountOverride?: number;
  qtaRate?: number;
  qtaAmountOverride?: number;
  electricityDutyRate?: number;
  gstRate?: number;
  ptvFee?: number;
  muctKmc?: number;
  previousDues?: number;
  advanceIncomeTaxRate?: number;
  fixedCharge?: number;
}

export interface EstimatedBillBreakdown {
  utility: UtilityCode;
  units: number;
  category: TariffTierCategory;
  isProtectedEligible: boolean;
  slabBreakdown: SlabBreakdownLine[];
  baseEnergyCharge: number;
  fixedCharge: number;
  fcSurcharge: number;
  fcaOrFfca: number;
  qta: number;
  electricityDuty: number;
  gst: number;
  ptvFee: number;
  muctKmc: number;
  advanceIncomeTax: number;
  previousDues: number;
  subtotalBeforeTax: number;
  totalBeforeIncomeTax: number;
  totalPayableWithinDueDate: number;
  latePayment: LatePaymentResult;
}

export interface LatePaymentResult {
  surcharge5: number;
  surcharge10: number;
  total1To3DaysLate: number;
  totalAfter3DaysLate: number;
}

export interface AuditDiscrepancy {
  field: string;
  label: string;
  printedPkr: number;
  expectedPkr: number;
  diffPkr: number;
}

export interface AuditResult {
  utility: UtilityCode;
  unitsConsumed: number;
  categoryExpected: TariffTierCategory;
  isProtectedEligible: boolean;
  protectedBrokenByMonthIndex: number | null;
  protectedBrokenByUnits: number | null;
  printedLineSum: number;
  printedTotalWithinDueDate: number;
  printedReconciliationDiff: number;
  expectedEstimate: EstimatedBillBreakdown;
  discrepancies: AuditDiscrepancy[];
  activeFilerSavingsPkr: number;
  latePaymentCheck: LatePaymentResult;
  flags: string[];
}

export interface SlabJumpSavingsResult {
  currentUnits: number;
  targetUnits: number;
  unitsToReduce: number;
  currentBillPkr: number;
  targetBillPkr: number;
  savingsPkr: number;
  crossesProtectedBoundary: boolean;
}

export interface KirayedarSplitInput {
  mainPrev: number;
  mainCurr: number;
  subPrev: number;
  subCurr: number;
  totalBillPkr: number;
}

export interface KirayedarSplitResult {
  totalUnits: number;
  mainUnits: number;
  subUnits: number;
  mainPercent: number;
  subPercent: number;
  mainSharePkr: number;
  subSharePkr: number;
  ratePerUnitEffective: number;
  whatsappSummary: string;
}

export interface SolarEstimate {
  systemSizeKw: number;
  monthlyBillPkr: number;
  estimatedCostMinPkr: number;
  estimatedCostMaxPkr: number;
  estimatedCostMidPkr: number;
  estimatedMonthlySavingsPkr: number;
  estimatedAnnualSavingsPkr: number;
  paybackYearsMin: number;
  paybackYearsMax: number;
  paybackYearsMid: number;
  notes: string;
}

interface SlabDef {
  label: string;
  from: number;
  to: number | null; // null = infinity
  rate: number;
}

export const DEFAULT_RATES = {
  fcSurchargePerUnit: 3.23,
  fcaPerUnit: 2.86,
  qtaPerUnit: 1.1948,
  electricityDutyRate: 0.015,
  gstRate: 0.18,
  ptvFee: 35,
  keMuctKmcFee: 20,
  advanceIncomeTaxRate: 0.075,
  advanceIncomeTaxThresholdPkr: 25_000,
} as const;

export const LIFELINE_SLABS: readonly SlabDef[] = [
  { label: "Lifeline 1–50", from: 1, to: 50, rate: 3.95 },
  { label: "Lifeline 51–100", from: 51, to: 100, rate: 7.74 },
];

export const PROTECTED_SLABS: readonly SlabDef[] = [
  { label: "Protected 1–100", from: 1, to: 100, rate: 10.54 },
  { label: "Protected 101–200", from: 101, to: 200, rate: 13.01 },
];

export const UNPROTECTED_SLABS: readonly SlabDef[] = [
  { label: "Unprotected 1–100", from: 1, to: 100, rate: 22.44 },
  { label: "Unprotected 101–200", from: 101, to: 200, rate: 28.91 },
  { label: "Unprotected 201–300", from: 201, to: 300, rate: 33.1 },
  { label: "Unprotected 301–400", from: 301, to: 400, rate: 36.46 },
  { label: "Unprotected 401–500", from: 401, to: 500, rate: 38.95 },
  { label: "Unprotected 501–600", from: 501, to: 600, rate: 40.22 },
  { label: "Unprotected 601–700", from: 601, to: 700, rate: 41.85 },
  { label: "Unprotected >700", from: 701, to: null, rate: 47.2 },
];

const SLAB_BOUNDARIES = [50, 100, 200, 300, 400, 500, 600, 700] as const;

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function roundInt(value: number): number {
  return Math.round(value);
}

function computeProgressiveSlabs(
  units: number,
  slabs: readonly SlabDef[]
): { lines: SlabBreakdownLine[]; total: number } {
  const safeUnits = Math.max(0, units);
  const lines: SlabBreakdownLine[] = [];
  let total = 0;

  for (const slab of slabs) {
    const start = slab.from - 1;
    if (safeUnits <= start) break;
    const cap = slab.to === null ? safeUnits : Math.min(safeUnits, slab.to);
    const tierUnits = cap - start;
    if (tierUnits <= 0) continue;

    const amount = round2(tierUnits * slab.rate);
    total = round2(total + amount);
    lines.push({
      label: slab.label,
      fromUnit: slab.from,
      toUnit: slab.to,
      units: tierUnits,
      ratePkr: slab.rate,
      amountPkr: amount,
    });
  }

  return { lines, total };
}

/**
 * Returns true if current month AND all prior 6 months stayed at or below 200 kWh.
 */
export function isProtectedEligible(
  currentUnits: number,
  previousSixMonthsUnits: readonly number[] = []
): boolean {
  if (currentUnits > 200) return false;
  return previousSixMonthsUnits.every((u) => u <= 200);
}

/**
 * Finds the first prior month spike (>200 kWh) that broke Protected eligibility.
 */
function findProtectedSpike(
  previousSixMonthsUnits: readonly number[]
): { index: number; units: number } | null {
  for (let i = 0; i < previousSixMonthsUnits.length; i++) {
    if (previousSixMonthsUnits[i] > 200) {
      return { index: i, units: previousSixMonthsUnits[i] };
    }
  }
  return null;
}

function determineCategory(
  units: number,
  previousSixMonthsUnits: readonly number[] = [],
  override?: TariffTierCategory
): TariffTierCategory {
  if (override) return override;
  const protectedOk = isProtectedEligible(units, previousSixMonthsUnits);
  if (protectedOk && units <= 100 && previousSixMonthsUnits.every((u) => u <= 100)) {
    return "lifeline";
  }
  if (protectedOk) {
    return "protected";
  }
  return "unprotected";
}

/**
 * Calculates Late Payment Surcharge: +5% (1–3 days late) and +10% (after 3 days late).
 */
export function calculateLatePayment(amountPkr: number): LatePaymentResult {
  const safe = Math.max(0, amountPkr);
  const surcharge5 = round2(safe * 0.05);
  const surcharge10 = round2(safe * 0.1);
  return {
    surcharge5,
    surcharge10,
    total1To3DaysLate: round2(safe + surcharge5),
    totalAfter3DaysLate: round2(safe + surcharge10),
  };
}

/**
 * Deterministically estimates a monthly residential electricity bill under Pakistan's
 * uniform base tariff plus configurable surcharges, duties, GST, PTV fee, MUCT, and AIT.
 */
export function estimateMonthlyBill(
  units: number,
  options: EstimateBillOptions = {}
): EstimatedBillBreakdown {
  const safeUnits = Math.max(0, units);
  const utility: UtilityCode = options.utility ?? "KE";
  const prevMonths = options.previousSixMonthsUnits ?? [];
  const protectedEligible = isProtectedEligible(safeUnits, prevMonths);
  const category = determineCategory(safeUnits, prevMonths, options.category);

  const slabs =
    category === "lifeline"
      ? LIFELINE_SLABS
      : category === "protected"
        ? PROTECTED_SLABS
        : UNPROTECTED_SLABS;

  const { lines: slabBreakdown, total: baseEnergyCharge } =
    computeProgressiveSlabs(safeUnits, slabs);

  const fixedCharge = round2(options.fixedCharge ?? 0);
  const fcSurchargeRate =
    options.fcSurchargeRate ?? DEFAULT_RATES.fcSurchargePerUnit;
  const fcSurcharge = round2(safeUnits * fcSurchargeRate);

  const fcaOrFfca = round2(
    options.fcaAmountOverride !== undefined
      ? options.fcaAmountOverride
      : safeUnits * (options.fcaRate ?? DEFAULT_RATES.fcaPerUnit)
  );

  const qta = round2(
    options.qtaAmountOverride !== undefined
      ? options.qtaAmountOverride
      : safeUnits * (options.qtaRate ?? DEFAULT_RATES.qtaPerUnit)
  );

  const edRate = options.electricityDutyRate ?? DEFAULT_RATES.electricityDutyRate;
  const eligibleForEd = Math.max(0, baseEnergyCharge + fixedCharge + fcaOrFfca + qta);
  const electricityDuty = round2(eligibleForEd * edRate);

  const gstRate = options.gstRate ?? DEFAULT_RATES.gstRate;
  const taxableBase = Math.max(
    0,
    baseEnergyCharge + fixedCharge + fcSurcharge + fcaOrFfca + qta
  );
  const gst = round2(taxableBase * gstRate);

  const ptvFee = round2(options.ptvFee ?? DEFAULT_RATES.ptvFee);
  const muctKmc = round2(
    options.muctKmc !== undefined
      ? options.muctKmc
      : utility === "KE"
        ? DEFAULT_RATES.keMuctKmcFee
        : 0
  );
  const previousDues = round2(options.previousDues ?? 0);

  const subtotalBeforeTax = round2(
    baseEnergyCharge + fixedCharge + fcSurcharge + fcaOrFfca + qta
  );

  const totalBeforeIncomeTax = round2(
    subtotalBeforeTax + electricityDuty + gst + ptvFee + muctKmc + previousDues
  );

  const filerStatus: FilerStatus = options.filerStatus ?? "UNKNOWN";
  const aitRate = options.advanceIncomeTaxRate ?? DEFAULT_RATES.advanceIncomeTaxRate;
  const appliesAit =
    filerStatus !== "ACTIVE" &&
    totalBeforeIncomeTax >= DEFAULT_RATES.advanceIncomeTaxThresholdPkr;

  const advanceIncomeTax = appliesAit ? round2(totalBeforeIncomeTax * aitRate) : 0;
  const totalPayableWithinDueDate = roundInt(
    Math.max(0, totalBeforeIncomeTax + advanceIncomeTax)
  );

  return {
    utility,
    units: safeUnits,
    category,
    isProtectedEligible: protectedEligible,
    slabBreakdown,
    baseEnergyCharge,
    fixedCharge,
    fcSurcharge,
    fcaOrFfca,
    qta,
    electricityDuty,
    gst,
    ptvFee,
    muctKmc,
    advanceIncomeTax,
    previousDues,
    subtotalBeforeTax,
    totalBeforeIncomeTax,
    totalPayableWithinDueDate,
    latePayment: calculateLatePayment(totalPayableWithinDueDate),
  };
}

/**
 * Independently audits a scanned bill against uniform tariff rules,
 * reconciles printed line items, detects prior-month spikes that broke Protected status,
 * and flags Active Taxpayer 7.5% Advance Income Tax savings when applicable.
 */
export function auditScannedBill(bill: ScannedBillData): AuditResult {
  const p = bill.printed_charges;
  const protectedEligible = isProtectedEligible(
    bill.units_consumed_kwh,
    bill.previous_6_months_units
  );
  const spike = findProtectedSpike(bill.previous_6_months_units);

  const expectedEstimate = estimateMonthlyBill(bill.units_consumed_kwh, {
    utility: bill.utility,
    previousSixMonthsUnits: bill.previous_6_months_units,
    filerStatus: bill.filer_status_printed,
    fcaAmountOverride: p.fca_or_ffca ?? 0,
    qtaAmountOverride: p.qta ?? 0,
    fixedCharge: p.fixed_charge ?? 0,
    ptvFee: p.ptv_fee ?? DEFAULT_RATES.ptvFee,
    muctKmc: p.muct_kmc ?? (bill.utility === "KE" ? DEFAULT_RATES.keMuctKmcFee : 0),
    previousDues: p.previous_dues ?? 0,
  });

  const printedLineSum = round2(
    (p.base_energy_charge ?? 0) +
      (p.fixed_charge ?? 0) +
      (p.fca_or_ffca ?? 0) +
      (p.qta ?? 0) +
      (p.electricity_duty ?? 0) +
      (p.gst ?? 0) +
      (p.ptv_fee ?? 0) +
      (p.muct_kmc ?? 0) +
      (p.advance_income_tax ?? 0) +
      (p.fc_surcharge ?? 0) +
      (p.previous_dues ?? 0)
  );

  const printedReconciliationDiff = round2(
    p.total_payable_within_due_date - printedLineSum
  );

  const discrepancies: AuditDiscrepancy[] = [];
  const checkField = (
    field: string,
    label: string,
    printed: number | null,
    expected: number
  ) => {
    if (printed === null) return;
    const diff = round2(printed - expected);
    if (Math.abs(diff) > 1) {
      discrepancies.push({
        field,
        label,
        printedPkr: printed,
        expectedPkr: expected,
        diffPkr: diff,
      });
    }
  };

  checkField(
    "base_energy_charge",
    "Base Energy Charge",
    p.base_energy_charge,
    expectedEstimate.baseEnergyCharge
  );
  checkField(
    "fc_surcharge",
    "FC Surcharge",
    p.fc_surcharge,
    expectedEstimate.fcSurcharge
  );
  checkField(
    "electricity_duty",
    "Electricity Duty (1.5%)",
    p.electricity_duty,
    expectedEstimate.electricityDuty
  );
  checkField("gst", "GST (18%)", p.gst, expectedEstimate.gst);
  checkField("ptv_fee", "PTV Fee", p.ptv_fee, DEFAULT_RATES.ptvFee);

  const flags: string[] = [];

  if (!protectedEligible && bill.units_consumed_kwh <= 200 && spike) {
    flags.push(
      `Protected status broken by a prior spike of ${spike.units} kWh (above 200 kWh limit).`
    );
  }

  const isFrontPageOnly =
    p.base_energy_charge === null &&
    p.fc_surcharge === null &&
    p.electricity_duty === null &&
    p.gst === null &&
    p.ptv_fee === null &&
    p.muct_kmc === null;

  if (!isFrontPageOnly && Math.abs(printedReconciliationDiff) > 1) {
    flags.push(
      `Printed line items sum to Rs ${printedLineSum.toFixed(2)}, differing from payable Rs ${p.total_payable_within_due_date} by Rs ${printedReconciliationDiff.toFixed(2)}.`
    );
  }

  let activeFilerSavingsPkr = 0;
  if (
    bill.filer_status_printed !== "ACTIVE" &&
    p.total_payable_within_due_date >= DEFAULT_RATES.advanceIncomeTaxThresholdPkr
  ) {
    activeFilerSavingsPkr =
      p.advance_income_tax && p.advance_income_tax > 0
        ? round2(p.advance_income_tax)
        : expectedEstimate.advanceIncomeTax;
    flags.push(
      `Becoming an Active Filer can save ~Rs ${Math.round(activeFilerSavingsPkr).toLocaleString("en-US")} (7.5% Advance Income Tax on bills ≥ Rs 25,000).`
    );
  }

  const latePaymentCheck = calculateLatePayment(p.total_payable_within_due_date);

  return {
    utility: bill.utility,
    unitsConsumed: bill.units_consumed_kwh,
    categoryExpected: expectedEstimate.category,
    isProtectedEligible: protectedEligible,
    protectedBrokenByMonthIndex: spike ? spike.index : null,
    protectedBrokenByUnits: spike ? spike.units : null,
    printedLineSum,
    printedTotalWithinDueDate: p.total_payable_within_due_date,
    printedReconciliationDiff,
    expectedEstimate,
    discrepancies,
    activeFilerSavingsPkr,
    latePaymentCheck,
    flags,
  };
}

/**
 * Calculates exact PKR saved by reducing usage just below the previous slab boundary (e.g. 305 → 300).
 */
export function calculateSlabJumpSavings(
  currentUnits: number,
  options: EstimateBillOptions = {}
): SlabJumpSavingsResult {
  const safeUnits = Math.max(0, Math.round(currentUnits));
  let targetUnits = 0;
  for (let i = SLAB_BOUNDARIES.length - 1; i >= 0; i--) {
    if (safeUnits > SLAB_BOUNDARIES[i]) {
      targetUnits = SLAB_BOUNDARIES[i];
      break;
    }
  }

  const currentBill = estimateMonthlyBill(safeUnits, options);
  const targetBill = estimateMonthlyBill(targetUnits, options);

  return {
    currentUnits: safeUnits,
    targetUnits,
    unitsToReduce: safeUnits - targetUnits,
    currentBillPkr: currentBill.totalPayableWithinDueDate,
    targetBillPkr: targetBill.totalPayableWithinDueDate,
    savingsPkr: Math.max(
      0,
      currentBill.totalPayableWithinDueDate - targetBill.totalPayableWithinDueDate
    ),
    crossesProtectedBoundary:
      currentBill.category === "unprotected" &&
      targetBill.category !== "unprotected",
  };
}

/**
 * Fair proportional unit-by-unit bill split between Main/Ground floor and Sub-meter/Upper floor.
 * Ensures mainSharePkr + subSharePkr === Math.round(totalBillPkr).
 */
export function calculateKirayedarSplit(
  input: KirayedarSplitInput
): KirayedarSplitResult {
  const totalUnits = input.mainCurr - input.mainPrev;
  const subUnits = input.subCurr - input.subPrev;

  if (totalUnits <= 0) {
    throw new Error("Main meter current reading must be greater than previous reading.");
  }
  if (subUnits < 0) {
    throw new Error("Sub-meter current reading cannot be less than previous reading.");
  }
  if (subUnits > totalUnits) {
    throw new Error("Sub-meter units cannot exceed total main meter units.");
  }
  if (input.totalBillPkr < 0) {
    throw new Error("Total bill amount cannot be negative.");
  }

  const mainUnits = totalUnits - subUnits;
  const roundedTotal = roundInt(input.totalBillPkr);

  const subRatio = subUnits / totalUnits;
  const mainRatio = mainUnits / totalUnits;

  const subSharePkr = roundInt(roundedTotal * subRatio);
  const mainSharePkr = roundedTotal - subSharePkr;

  const subPercent = round2(subRatio * 100);
  const mainPercent = round2(mainRatio * 100);
  const ratePerUnitEffective = round2(roundedTotal / totalUnits);

  const whatsappSummary = [
    "Bijli Buddy — Kirayedar Bill Hisaab",
    `Total Bill: Rs ${roundedTotal.toLocaleString("en-US")} (${totalUnits} kWh @ Rs ${ratePerUnitEffective.toFixed(2)}/unit)`,
    `Ground / Main: ${mainUnits} kWh (${mainPercent.toFixed(1)}%) = Rs ${mainSharePkr.toLocaleString("en-US")}`,
    `Upper / Sub-meter: ${subUnits} kWh (${subPercent.toFixed(1)}%) = Rs ${subSharePkr.toLocaleString("en-US")}`,
    "Barabar unit-wise taqseem (zero jhagra).",
  ].join("\n");

  return {
    totalUnits,
    mainUnits,
    subUnits,
    mainPercent,
    subPercent,
    mainSharePkr,
    subSharePkr,
    ratePerUnitEffective,
    whatsappSummary,
  };
}

/**
 * Estimates 5 kW rooftop solar cost (~Rs 700,000–1,100,000), monthly savings,
 * and payback period (~2.5–4 years without batteries).
 */
export function estimateSolarPayback(monthlyBillPkr: number): SolarEstimate {
  const safeBill = Math.max(0, monthlyBillPkr);
  const costMin = 700_000;
  const costMax = 1_100_000;
  const costMid = 900_000;

  // Approximate offset: ~80% of bill without battery backup, capped near 5 kW practical output
  const estimatedMonthlySavingsPkr = roundInt(Math.min(safeBill * 0.85, 38_000));
  const estimatedAnnualSavingsPkr = estimatedMonthlySavingsPkr * 12;

  const rawMinYears =
    estimatedAnnualSavingsPkr > 0 ? costMin / estimatedAnnualSavingsPkr : 0;
  const rawMaxYears =
    estimatedAnnualSavingsPkr > 0 ? costMax / estimatedAnnualSavingsPkr : 0;
  const rawMidYears =
    estimatedAnnualSavingsPkr > 0 ? costMid / estimatedAnnualSavingsPkr : 0;

  return {
    systemSizeKw: 5,
    monthlyBillPkr: roundInt(safeBill),
    estimatedCostMinPkr: costMin,
    estimatedCostMaxPkr: costMax,
    estimatedCostMidPkr: costMid,
    estimatedMonthlySavingsPkr,
    estimatedAnnualSavingsPkr,
    paybackYearsMin: round2(rawMinYears),
    paybackYearsMax: round2(rawMaxYears),
    paybackYearsMid: round2(rawMidYears),
    notes:
      "Estimates assume a 5 kW on-grid rooftop solar system without batteries (~Rs 700k–1.1M, ~2.5–4 yr typical payback for high-usage homes).",
  };
}
