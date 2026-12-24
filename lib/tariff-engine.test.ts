import { describe, expect, it } from "vitest";
import {
  auditScannedBill,
  calculateKirayedarSplit,
  calculateLatePayment,
  calculateSlabJumpSavings,
  estimateMonthlyBill,
  estimateSolarPayback,
  isProtectedEligible,
} from "./tariff-engine";
import { SAMPLE_BILL_HIGH_310, SAMPLE_BILL_SHAHEEN_179 } from "./sample-bills";

describe("Bijli Buddy tariff engine", () => {
  it("calculates Lifeline 50-unit and 100-unit base energy charges accurately", () => {
    const fifty = estimateMonthlyBill(50, {
      utility: "LESCO",
      previousSixMonthsUnits: [40, 45, 50, 48, 42, 49],
    });
    expect(fifty.category).toBe("lifeline");
    expect(fifty.baseEnergyCharge).toBeCloseTo(50 * 3.95, 2);
    expect(fifty.muctKmc).toBe(0);

    const hundred = estimateMonthlyBill(100, {
      utility: "LESCO",
      previousSixMonthsUnits: [70, 80, 90, 95, 85, 88],
    });
    expect(hundred.category).toBe("lifeline");
    expect(hundred.baseEnergyCharge).toBeCloseTo(50 * 3.95 + 50 * 7.74, 2);
  });

  it("marks Shaheen 179 kWh as unprotected because of the prior 256 kWh spike", () => {
    expect(
      isProtectedEligible(179, [182, 199, 256, 168, 124, 162])
    ).toBe(false);
    expect(
      isProtectedEligible(179, [182, 199, 200, 168, 124, 162])
    ).toBe(true);
  });

  it("captures the significant Protected vs Unprotected repricing difference at 179 kWh", () => {
    const protectedBill = estimateMonthlyBill(179, {
      category: "protected",
      utility: "KE",
    });
    const unprotectedBill = estimateMonthlyBill(179, {
      category: "unprotected",
      utility: "KE",
    });

    expect(protectedBill.baseEnergyCharge).toBeCloseTo(
      100 * 10.54 + 79 * 13.01,
      2
    );
    expect(unprotectedBill.baseEnergyCharge).toBeCloseTo(
      100 * 22.44 + 79 * 28.91,
      2
    );
    expect(unprotectedBill.totalPayableWithinDueDate).toBeGreaterThan(
      protectedBill.totalPayableWithinDueDate * 1.5
    );
  });

  it("calculates the 300 → 301 slab jump delta accurately", () => {
    const savings = calculateSlabJumpSavings(301, {
      utility: "KE",
      previousSixMonthsUnits: [240, 260, 280, 250, 270, 290],
    });

    expect(savings.targetUnits).toBe(300);
    expect(savings.unitsToReduce).toBe(1);
    expect(savings.savingsPkr).toBeGreaterThan(0);

    const b300 = estimateMonthlyBill(300, {
      utility: "KE",
      previousSixMonthsUnits: [240, 260, 280, 250, 270, 290],
    });
    const b301 = estimateMonthlyBill(301, {
      utility: "KE",
      previousSixMonthsUnits: [240, 260, 280, 250, 270, 290],
    });
    expect(b301.baseEnergyCharge - b300.baseEnergyCharge).toBeCloseTo(36.46, 2);
  });

  it("applies 7.5% Advance Income Tax only for non-active filers on bills >= Rs 25,000", () => {
    const nonFiler = estimateMonthlyBill(650, {
      utility: "KE",
      previousSixMonthsUnits: [500, 520, 550, 600, 620, 640],
      filerStatus: "NON_FILER",
    });
    expect(nonFiler.totalBeforeIncomeTax).toBeGreaterThanOrEqual(25_000);
    expect(nonFiler.advanceIncomeTax).toBeCloseTo(
      nonFiler.totalBeforeIncomeTax * 0.075,
      2
    );

    const activeFiler = estimateMonthlyBill(650, {
      utility: "KE",
      previousSixMonthsUnits: [500, 520, 550, 600, 620, 640],
      filerStatus: "ACTIVE",
    });
    expect(activeFiler.advanceIncomeTax).toBe(0);
    expect(nonFiler.totalPayableWithinDueDate - activeFiler.totalPayableWithinDueDate).toBeGreaterThan(
      1_500
    );

    const highAudit = auditScannedBill(SAMPLE_BILL_HIGH_310);
    expect(highAudit.activeFilerSavingsPkr).toBeGreaterThan(0);
  });

  it("reconciles MUCT (Rs 20), FC surcharge, and previous dues on SAMPLE_BILL_SHAHEEN_179", () => {
    const audit = auditScannedBill(SAMPLE_BILL_SHAHEEN_179);

    expect(audit.isProtectedEligible).toBe(false);
    expect(audit.protectedBrokenByUnits).toBe(256);
    expect(audit.expectedEstimate.muctKmc).toBe(20);
    expect(audit.expectedEstimate.fcSurcharge).toBeCloseTo(578.17, 2);
    expect(audit.expectedEstimate.previousDues).toBeCloseTo(-0.18, 2);
    expect(Math.abs(audit.printedReconciliationDiff)).toBeLessThanOrEqual(1);
    expect(audit.flags.some((f) => f.includes("256 kWh"))).toBe(true);
  });

  it("computes late payment surcharges of 5% (1–3 days) and 10% (after 3 days)", () => {
    const late = calculateLatePayment(10_000);
    expect(late.surcharge5).toBe(500);
    expect(late.surcharge10).toBe(1_000);
    expect(late.total1To3DaysLate).toBe(10_500);
    expect(late.totalAfter3DaysLate).toBe(11_000);
  });

  it("splits Kirayedar bills proportionally and sums shares exactly to total bill", () => {
    const split = calculateKirayedarSplit({
      mainPrev: 10_000,
      mainCurr: 10_300,
      subPrev: 2_000,
      subCurr: 2_125,
      totalBillPkr: 15_001,
    });

    expect(split.totalUnits).toBe(300);
    expect(split.subUnits).toBe(125);
    expect(split.mainUnits).toBe(175);
    expect(split.mainSharePkr + split.subSharePkr).toBe(15_001);
    expect(split.whatsappSummary).toContain("Bijli Buddy");
    expect(split.whatsappSummary).toContain("Upper / Sub-meter");
  });

  it("estimates 5 kW rooftop solar cost range and payback period", () => {
    const solar = estimateSolarPayback(35_000);
    expect(solar.systemSizeKw).toBe(5);
    expect(solar.estimatedCostMinPkr).toBe(700_000);
    expect(solar.estimatedCostMaxPkr).toBe(1_100_000);
    expect(solar.paybackYearsMid).toBeGreaterThanOrEqual(2);
    expect(solar.paybackYearsMid).toBeLessThanOrEqual(4.5);
  });
});
