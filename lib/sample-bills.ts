import type { ScannedBillData } from "./tariff-engine";

/**
 * Verified K-Electric residential sample bill (179 kWh, unprotected because of a
 * prior 256 kWh spike in the 6-month lookback window).
 */
export const SAMPLE_BILL_SHAHEEN_179: ScannedBillData = {
  utility: "KE",
  consumer_name_masked: "A***",
  account_number_last4: "5678",
  feeder_name: "Shaheen",
  tariff_category: "Residential A1-R",
  sanctioned_load_kw: 1,
  billing_month: "Jul 2025",
  due_date: "2025-08-01",
  previous_reading: 71781,
  current_reading: 71960,
  units_consumed_kwh: 179,
  is_protected_printed: false,
  previous_6_months_units: [182, 199, 256, 168, 124, 162],
  printed_charges: {
    base_energy_charge: 5382.53,
    fixed_charge: null,
    fca_or_ffca: -504,
    qta: null,
    electricity_duty: 81.85,
    gst: 996.94,
    ptv_fee: 35,
    muct_kmc: 20,
    advance_income_tax: null,
    fc_surcharge: 578.17,
    previous_dues: -0.18,
    late_payment_surcharge_5: 272.84,
    late_payment_surcharge_10: 545.67,
    total_payable_within_due_date: 6591,
    total_payable_after_due_date: 7136,
  },
  filer_status_printed: "UNKNOWN",
};

/**
 * High-usage 310 kWh unprotected Non-Filer demo bill illustrating the 300 → 301 slab
 * jump and the 7.5% Advance Income Tax savings opportunity on bills ≥ Rs 25,000.
 */
export const SAMPLE_BILL_HIGH_310: ScannedBillData = {
  utility: "KE",
  consumer_name_masked: "S***",
  account_number_last4: "4821",
  feeder_name: "Gulshan Block 7",
  tariff_category: "Residential A1-R",
  sanctioned_load_kw: 3,
  billing_month: "Aug 2025",
  due_date: "2025-09-05",
  previous_reading: 14210,
  current_reading: 14520,
  units_consumed_kwh: 310,
  is_protected_printed: false,
  previous_6_months_units: [240, 265, 290, 315, 298, 285],
  printed_charges: {
    base_energy_charge: 8809.6,
    fixed_charge: 200,
    fca_or_ffca: 886.6,
    qta: 370.39,
    electricity_duty: 154,
    gst: 2028.22,
    ptv_fee: 35,
    muct_kmc: 20,
    advance_income_tax: 1912.79,
    fc_surcharge: 1001.3,
    previous_dues: 12000,
    late_payment_surcharge_5: 1370.9,
    late_payment_surcharge_10: 2741.79,
    total_payable_within_due_date: 27418,
    total_payable_after_due_date: 30160,
  },
  filer_status_printed: "NON_FILER",
};

/**
 * Genuinely Protected residential demo bill (145 kWh, all previous 6 months <= 200 kWh).
 */
export const SAMPLE_BILL_PROTECTED_145: ScannedBillData = {
  utility: "KE",
  consumer_name_masked: "F***",
  account_number_last4: "2044",
  feeder_name: "Bahadurabad",
  tariff_category: "Residential A1-R",
  sanctioned_load_kw: 1,
  billing_month: "Aug 2025",
  due_date: "2025-09-03",
  previous_reading: 22100,
  current_reading: 22245,
  units_consumed_kwh: 145,
  is_protected_printed: true,
  previous_6_months_units: [128, 140, 152, 134, 148, 139],
  printed_charges: {
    base_energy_charge: 1639.45,
    fixed_charge: null,
    fca_or_ffca: 414.7,
    qta: 173.25,
    electricity_duty: 33.41,
    gst: 485.24,
    ptv_fee: 35,
    muct_kmc: 20,
    advance_income_tax: null,
    fc_surcharge: 468.35,
    previous_dues: 0,
    late_payment_surcharge_5: 163.47,
    late_payment_surcharge_10: 326.94,
    total_payable_within_due_date: 3269,
    total_payable_after_due_date: 3596,
  },
  filer_status_printed: "UNKNOWN",
};

export const SAMPLE_BILLS: readonly ScannedBillData[] = [
  SAMPLE_BILL_PROTECTED_145,
  SAMPLE_BILL_SHAHEEN_179,
  SAMPLE_BILL_HIGH_310,
];
