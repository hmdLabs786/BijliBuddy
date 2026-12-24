"use client";

import { useRef, useState } from "react";
import {
  Camera,
  ShieldCheck,
  FileWarning,
  Copy,
  Check,
  X,
  Upload,
  AlertTriangle,
  Sparkles,
  Info,
} from "lucide-react";
import {
  auditScannedBill,
  type AuditResult,
  type ScannedBillData,
} from "@/lib/tariff-engine";
import { SAMPLE_BILL_HIGH_310, SAMPLE_BILL_SHAHEEN_179 } from "@/lib/sample-bills";
import { postExplainAudit, postScanBill } from "@/lib/api-client";
import type { ExplainLanguage } from "@/lib/validation";
import type { Translations } from "@/lib/i18n";

interface ScanViewProps {
  bill: ScannedBillData;
  audit: AuditResult;
  language: ExplainLanguage;
  t: Translations;
  onBillLoaded: (scanned: ScannedBillData, audit: AuditResult) => void;
}

export function ScanView({ bill, audit, language, t, onBillLoaded }: ScanViewProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [explaining, setExplaining] = useState(false);
  const [complaintOpen, setComplaintOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleFileSelected = async (file?: File | null) => {
    if (!file) return;
    setError(null);
    setExplanation(null);

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please upload a JPG, PNG, or WebP bill image.");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError("File is larger than 4 MB. Please take a smaller photo.");
      return;
    }

    setScanning(true);
    try {
      const result = await postScanBill(file);
      onBillLoaded(result.scanned, result.audit);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not scan bill. You can test offline sample bills below."
      );
    } finally {
      setScanning(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const loadSample = (sample: ScannedBillData) => {
    setError(null);
    setExplanation(null);
    const computed = auditScannedBill(sample);
    onBillLoaded(sample, computed);
  };

  const handleExplain = async () => {
    setExplaining(true);
    setError(null);
    try {
      const res = await postExplainAudit(audit, language);
      setExplanation(res.explanation);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load explanation.");
    } finally {
      setExplaining(false);
    }
  };

  const p = bill.printed_charges;
  const e = audit.expectedEstimate;

  const isFrontPageOnly =
    p.base_energy_charge === null &&
    p.fc_surcharge === null &&
    p.electricity_duty === null &&
    p.gst === null &&
    p.ptv_fee === null &&
    p.muct_kmc === null;

  const allComparisonRows: Array<{
    label: string;
    printed: number | null;
    expected: number | null;
  }> = [
    { label: "Base Energy Charge", printed: p.base_energy_charge, expected: e.baseEnergyCharge },
    { label: "FC Surcharge", printed: p.fc_surcharge, expected: e.fcSurcharge },
    { label: "FCA / FFCA", printed: p.fca_or_ffca, expected: p.fca_or_ffca ?? 0 },
    { label: "QTA", printed: p.qta, expected: p.qta ?? 0 },
    { label: "Electricity Duty (1.5%)", printed: p.electricity_duty, expected: e.electricityDuty },
    { label: "GST (18%)", printed: p.gst, expected: e.gst },
    { label: "PTV Fee", printed: p.ptv_fee, expected: e.ptvFee },
    { label: "MUCT / KMC", printed: p.muct_kmc, expected: e.muctKmc },
    { label: "Previous Dues / Adj.", printed: p.previous_dues, expected: e.previousDues },
    { label: "Advance Income Tax (7.5%)", printed: p.advance_income_tax, expected: e.advanceIncomeTax },
  ];

  const comparisonRows = isFrontPageOnly
    ? allComparisonRows.filter(
        (r) => r.printed !== null || (r.expected !== null && Math.abs(r.expected) > 0)
      )
    : allComparisonRows;

  const complaintDraft = [
    `Subject: Bill Audit Request — Account ****${bill.account_number_last4} (${bill.billing_month})`,
    "",
    `To: ${bill.utility} Customer Care (118) / NEPRA Consumer Affairs,`,
    "",
    `I am requesting a review of my ${bill.billing_month} residential bill (${bill.units_consumed_kwh} kWh, feeder: ${bill.feeder_name}).`,
    `Printed payable: Rs ${p.total_payable_within_due_date.toLocaleString("en-US")}.`,
    audit.flags.length > 0
      ? `Audit flags noted:\n- ${audit.flags.join("\n- ")}`
      : "Please verify slab calculation and applicable taxes.",
    "",
    "Regards,",
    `${bill.consumer_name_masked} (Account ****${bill.account_number_last4})`,
  ].join("\n");

  const copyComplaint = async () => {
    try {
      await navigator.clipboard.writeText(complaintDraft);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[26px] font-bold tracking-[-0.6px] text-on-surface sm:text-[34px]">
            {t.scan.title}
          </h1>
          <p className="text-sm text-on-surface-muted">{t.scan.subtitle}</p>
        </div>

        <span className="inline-flex min-h-11 items-center gap-2 rounded-full bg-safe-container px-4 text-xs font-semibold text-on-safe-container">
          <ShieldCheck className="h-4 w-4 text-safe" />
          {t.scan.zeroStorage}
        </span>
      </div>

      {/* Scanner Viewfinder + Sample Buttons */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="relative overflow-hidden rounded-[28px] bg-scanner p-7 lg:col-span-7">
          {scanning && (
            <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-primary shadow-[0_0_20px_#FF5A1F] animate-scanline" />
          )}

          <div className="flex flex-col items-center justify-center rounded-[22px] bg-surface/80 p-8 text-center shadow-card">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-container text-primary">
              <Camera className="h-7 w-7" />
            </span>
            <h2 className="mt-4 font-display text-xl font-bold text-on-surface">
              {scanning ? t.scan.scanningTitle : t.scan.uploadTitle}
            </h2>
            <p className="mt-1 max-w-md text-sm text-on-surface-muted">
              {t.scan.uploadSub}
            </p>

            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(ev) => handleFileSelected(ev.target.files?.[0])}
            />

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                disabled={scanning}
                onClick={() => inputRef.current?.click()}
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-on-primary transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                <Upload className="h-4 w-4" />
                {scanning ? t.scan.auditingBtn : t.scan.uploadBtn}
              </button>
            </div>

            {error && (
              <div className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-danger-container px-4 py-2.5 text-sm font-medium text-on-danger-container">
                <AlertTriangle className="h-4 w-4 shrink-0 text-danger" />
                {error}
              </div>
            )}
          </div>
        </section>

        {/* Offline Demo Samples */}
        <section className="card-surface flex flex-col justify-between p-7 lg:col-span-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-on-surface">
              {t.scan.demoTitle}
            </h2>
            <p className="mt-1 text-sm text-on-surface-muted">{t.scan.demoSub}</p>

            <div className="mt-5 space-y-3">
              <button
                type="button"
                onClick={() => loadSample(SAMPLE_BILL_SHAHEEN_179)}
                className="flex min-h-16 w-full items-center justify-between rounded-[20px] bg-surface-elevated p-4 text-start transition-colors hover:bg-primary-container"
              >
                <div>
                  <p className="font-display text-sm font-bold text-on-surface">
                    Shaheen 179 Sample
                  </p>
                  <p className="text-xs text-on-surface-muted">
                    KE · Prior 256 kWh spike broke Protected
                  </p>
                </div>
                <span dir="ltr" className="font-display text-sm font-bold text-on-surface tabular-nums">
                  Rs 6,591
                </span>
              </button>

              <button
                type="button"
                onClick={() => loadSample(SAMPLE_BILL_HIGH_310)}
                className="flex min-h-16 w-full items-center justify-between rounded-[20px] bg-surface-elevated p-4 text-start transition-colors hover:bg-primary-container"
              >
                <div>
                  <p className="font-display text-sm font-bold text-on-surface">
                    High-Bill 310 Sample
                  </p>
                  <p className="text-xs text-on-surface-muted">
                    KE · 300→301 jump & 7.5% AIT Non-Filer
                  </p>
                </div>
                <span dir="ltr" className="font-display text-sm font-bold text-on-surface tabular-nums">
                  Rs 27,418
                </span>
              </button>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 rounded-[18px] bg-surface-elevated px-4 py-3 text-xs text-on-surface-muted">
            <span>{t.scan.maskedAccount}</span>
            <span dir="ltr" className="font-semibold text-on-surface tabular-nums">
              {bill.consumer_name_masked} · ****{bill.account_number_last4}
            </span>
          </div>
        </section>
      </div>

      {/* Audit Explanation & Active Filer Pill */}
      <section className="card-surface p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-display text-xl font-bold text-on-surface">
              {t.scan.auditTitle} · {bill.billing_month}
            </h2>
            {audit.activeFilerSavingsPkr > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-safe-container px-3.5 py-1.5 text-xs font-semibold text-on-safe-container">
                <Sparkles className="h-3.5 w-3.5 text-safe" />
                Save ~Rs {Math.round(audit.activeFilerSavingsPkr).toLocaleString("en-US")} (Active Filer)
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleExplain}
              disabled={explaining}
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-lcd px-5 text-sm font-semibold text-on-lcd transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              <Sparkles className="h-4 w-4 text-primary" />
              {explaining ? t.scan.thinkingBtn : "Explain Bill"}
            </button>

            <button
              type="button"
              onClick={() => setComplaintOpen(true)}
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-surface-elevated px-5 text-sm font-semibold text-on-surface transition-colors hover:bg-danger-container hover:text-on-danger-container"
            >
              <FileWarning className="h-4 w-4" />
              {t.scan.complaintBtn}
            </button>
          </div>
        </div>

        {isFrontPageOnly && (
          <div className="mt-5 flex items-start gap-2.5 rounded-[18px] bg-scanner px-4 py-3 text-sm font-medium text-on-scanner">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-scanner-deep" />
            <span>
              Front page scanned — itemized tax breakdown is on the back of the bill. Upload the back page to audit every line.
            </span>
          </div>
        )}

        {explanation && (
          <div className="mt-5 rounded-[20px] bg-primary-container p-5 text-sm leading-relaxed text-on-primary-container">
            {explanation}
          </div>
        )}

        {audit.flags.length > 0 && (
          <ul className="mt-5 space-y-2">
            {audit.flags.map((flag, i) => (
              <li
                key={i}
                className="flex items-start gap-2.5 rounded-[16px] bg-warning-container px-4 py-3 text-sm font-medium text-on-warning-container"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                <span>{flag}</span>
              </li>
            ))}
          </ul>
        )}

        {/* Printed vs Audited Comparison Table (Borderless Tonal Rows) */}
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr className="text-xs font-semibold uppercase tracking-wide text-on-surface-muted">
                <th className="pb-3">Charge Line</th>
                <th className="pb-3 text-right">Printed</th>
                <th className="pb-3 text-right">Engine Audit</th>
                <th className="pb-3 text-right">Delta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-subtle">
              {comparisonRows.map((row) => {
                const printedVal = row.printed ?? 0;
                const expectedVal = row.expected ?? 0;
                const delta = printedVal - expectedVal;
                const isSignificant = row.printed !== null && Math.abs(delta) > 1;
                return (
                  <tr key={row.label}>
                    <td className="py-3 font-medium text-on-surface">{row.label}</td>
                    <td className="py-3 text-right text-on-surface-muted tabular-nums">
                      {row.printed === null ? "—" : `Rs ${row.printed.toFixed(2)}`}
                    </td>
                    <td className="py-3 text-right text-on-surface tabular-nums">
                      Rs {expectedVal.toFixed(2)}
                    </td>
                    <td
                      className={`py-3 text-right font-semibold tabular-nums ${
                        isSignificant ? "text-danger" : "text-safe"
                      }`}
                    >
                      {row.printed === null
                        ? "—"
                        : `${delta >= 0 ? "+" : ""}Rs ${delta.toFixed(2)}`}
                    </td>
                  </tr>
                );
              })}
              <tr className="font-display text-base font-bold text-on-surface">
                <td className="pt-4">Total Payable (Within Due Date)</td>
                <td className="pt-4 text-right tabular-nums">
                  Rs {p.total_payable_within_due_date.toLocaleString("en-US")}
                </td>
                <td className="pt-4 text-right tabular-nums">
                  Rs {e.totalPayableWithinDueDate.toLocaleString("en-US")}
                </td>
                <td className="pt-4 text-right tabular-nums text-on-surface-muted">
                  Reconcile diff: Rs {audit.printedReconciliationDiff.toFixed(2)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Draft Complaint Modal */}
      {complaintOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-lcd/50 p-4 backdrop-blur-sm">
          <div className="card-surface w-full max-w-lg p-7">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-xl font-bold text-on-surface">
                Draft 118 / NEPRA Complaint
              </h3>
              <button
                type="button"
                onClick={() => setComplaintOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-elevated text-on-surface"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <pre className="mt-4 max-h-72 overflow-y-auto whitespace-pre-wrap rounded-[20px] bg-surface-elevated p-4 font-sans text-sm leading-relaxed text-on-surface">
              {complaintDraft}
            </pre>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={copyComplaint}
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-on-primary"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied!" : "Copy Draft"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
