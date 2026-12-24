"use client";

import { useMemo, useRef, useState } from "react";
import {
  Gauge,
  Share2,
  ShieldCheck,
  AlertTriangle,
  Camera,
  Trash2,
  Save,
  Info,
} from "lucide-react";
import {
  calculateKirayedarSplit,
  type ScannedBillData,
} from "@/lib/tariff-engine";
import { postScanMeter } from "@/lib/api-client";
import type { MeterReadingRecord } from "@/lib/store";
import type { Translations } from "@/lib/i18n";

interface MeterViewProps {
  bill: ScannedBillData;
  t: Translations;
  meterReadings: MeterReadingRecord[];
  onAddReading: (readingKwh: number, source: "manual" | "photo") => void;
  onDeleteReading: (id: string) => void;
}

export function MeterView({
  bill,
  t,
  meterReadings,
  onAddReading,
  onDeleteReading,
}: MeterViewProps) {
  const sortedReadings = useMemo(
    () =>
      [...meterReadings].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      ),
    [meterReadings]
  );

  const initialReading =
    sortedReadings.length > 0
      ? String(sortedReadings[0].readingKwh)
      : bill.previous_reading > 0
        ? String(bill.previous_reading + 110)
        : "";

  const fileRef = useRef<HTMLInputElement | null>(null);
  const [todayReading, setTodayReading] = useState<string>(initialReading);
  const [daysElapsed, setDaysElapsed] = useState<string>("15");
  const [scanning, setScanning] = useState(false);
  const [scanMsg, setScanMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [mainPrev, setMainPrev] = useState<string>(String(bill.previous_reading));
  const [mainCurr, setMainCurr] = useState<string>(String(bill.current_reading));
  const [subPrev, setSubPrev] = useState<string>("4200");
  const [subCurr, setSubCurr] = useState<string>("4272");
  const [totalBillInput, setTotalBillInput] = useState<string>(
    String(Math.round(bill.printed_charges.total_payable_within_due_date))
  );

  const pace = useMemo(() => {
    const todayNum = Number(todayReading);
    const daysNum = Math.max(1, Math.min(31, Number(daysElapsed) || 15));
    const usedSoFar = todayReading.trim()
      ? Math.max(0, todayNum - bill.previous_reading)
      : 0;
    const dailyAvg = usedSoFar / daysNum;
    const projectedMonthly = Math.round(dailyAvg * 30);
    const pct = Math.min(100, Math.round((projectedMonthly / 200) * 100));
    return { usedSoFar, dailyAvg, projectedMonthly, pct, isSafe: projectedMonthly <= 200 };
  }, [todayReading, daysElapsed, bill.previous_reading]);

  const handleMeterPhoto = async (file?: File | null) => {
    if (!file) return;
    setScanMsg(null);
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setScanMsg({ type: "err", text: "Please upload a JPG, PNG, or WebP meter photo." });
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setScanMsg({ type: "err", text: "Photo must be under 4 MB." });
      return;
    }
    setScanning(true);
    try {
      const res = await postScanMeter(file);
      const val = Math.round(res.reading_kwh);
      setTodayReading(String(val));
      if (sortedReadings[0]?.readingKwh === val) {
        setScanMsg({
          type: "ok",
          text: `${val.toLocaleString("en-US")} kWh is already saved as your latest reading.`,
        });
      } else {
        onAddReading(val, "photo");
        setScanMsg({
          type: "ok",
          text: `Read ${val.toLocaleString("en-US")} kWh (${res.confidence} confidence) and saved to history.`,
        });
      }
    } catch (err) {
      setScanMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Could not read meter photo.",
      });
    } finally {
      setScanning(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleManualSave = () => {
    if (!todayReading.trim()) {
      setScanMsg({ type: "err", text: "Please enter today's meter digits first." });
      return;
    }
    const val = Number(todayReading);
    if (!Number.isFinite(val) || val < 0) return;
    const rounded = Math.round(val);
    if (sortedReadings[0]?.readingKwh === rounded) {
      setScanMsg({
        type: "ok",
        text: `${rounded.toLocaleString("en-US")} kWh is already saved — enter a newer reading to log progress.`,
      });
      return;
    }
    onAddReading(rounded, "manual");
    setScanMsg({
      type: "ok",
      text: `Saved ${rounded.toLocaleString("en-US")} kWh to your reading history.`,
    });
  };

  const splitResult = useMemo(() => {
    try {
      const result = calculateKirayedarSplit({
        mainPrev: Number(mainPrev) || 0,
        mainCurr: Number(mainCurr) || 0,
        subPrev: Number(subPrev) || 0,
        subCurr: Number(subCurr) || 0,
        totalBillPkr: Number(totalBillInput) || 0,
      });
      return { data: result, error: null };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : "Check meter readings.",
      };
    }
  }, [mainPrev, mainCurr, subPrev, subCurr, totalBillInput]);

  const whatsappHref = splitResult.data
    ? `https://wa.me/?text=${encodeURIComponent(splitResult.data.whatsappSummary)}`
    : "#";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-[26px] font-bold tracking-[-0.6px] text-on-surface sm:text-[34px]">
          {t.meter.title}
        </h1>
        <p className="text-sm text-on-surface-muted">{t.meter.subtitle}</p>
      </div>

      {/* Live Meter Pace Check */}
      <section className="card-surface p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-scanner">
              <Gauge className="h-5 w-5 text-scanner-deep" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-on-surface">
                {t.meter.paceTitle}
              </h2>
              <p className="text-xs text-on-surface-muted tabular-nums">
                {t.meter.lastReading}:{" "}
                <span dir="ltr">{bill.previous_reading.toLocaleString("en-US")}</span>
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
              pace.isSafe
                ? "bg-safe-container text-on-safe-container"
                : "bg-danger-container text-on-danger-container"
            }`}
          >
            {pace.isSafe ? (
              <ShieldCheck className="h-3.5 w-3.5 text-safe" />
            ) : (
              <AlertTriangle className="h-3.5 w-3.5 text-danger" />
            )}
            {pace.isSafe ? t.meter.onTrack : t.meter.atRisk}
          </span>
        </div>

        {/* Honest micro-note */}
        <div className="flex items-start gap-2.5 rounded-[16px] bg-scanner px-4 py-3 text-xs leading-relaxed text-on-scanner">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-scanner-deep" />
          <span>
            Pakistan utilities don&apos;t provide public real-time meter APIs—snap a photo or enter today&apos;s digits to track your real daily kWh pace.
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs font-semibold text-on-surface-muted">
              {t.meter.todayReading}
            </span>
            <input
              type="number"
              value={todayReading}
              onChange={(e) => setTodayReading(e.target.value)}
              className="mt-1.5 min-h-12 w-full rounded-[16px] bg-surface-elevated px-4 text-base font-bold text-on-surface outline-none focus:ring-2 focus:ring-primary tabular-nums"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-on-surface-muted">
              {t.meter.daysElapsed}
            </span>
            <input
              type="number"
              min={1}
              max={31}
              value={daysElapsed}
              onChange={(e) => setDaysElapsed(e.target.value)}
              className="mt-1.5 min-h-12 w-full rounded-[16px] bg-surface-elevated px-4 text-base font-bold text-on-surface outline-none focus:ring-2 focus:ring-primary tabular-nums"
            />
          </label>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => handleMeterPhoto(e.target.files?.[0])}
        />

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={scanning}
            onClick={() => fileRef.current?.click()}
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-on-primary transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            <Camera className="h-4 w-4" />
            {scanning ? "Reading Photo…" : "Snap Meter Photo"}
          </button>

          <button
            type="button"
            onClick={handleManualSave}
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-lcd px-5 text-sm font-semibold text-on-lcd transition-opacity hover:opacity-90"
          >
            <Save className="h-4 w-4" />
            Save Reading
          </button>
        </div>

        {scanMsg && (
          <p
            className={`rounded-[16px] px-4 py-2.5 text-sm font-medium ${
              scanMsg.type === "ok"
                ? "bg-safe-container text-on-safe-container"
                : "bg-danger-container text-on-danger-container"
            }`}
          >
            {scanMsg.text}
          </p>
        )}

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="text-on-surface-muted tabular-nums">
              {t.meter.usedSoFar}:{" "}
              <strong dir="ltr" className="text-on-surface">
                {pace.usedSoFar} kWh
              </strong>{" "}
              (<span dir="ltr">{pace.dailyAvg.toFixed(1)} kWh/day</span>)
            </span>
            <span className="font-display font-bold text-on-surface tabular-nums">
              {t.meter.projected}: <span dir="ltr">{pace.projectedMonthly} / 200 kWh</span>
            </span>
          </div>
          <div className="h-4 w-full overflow-hidden rounded-full bg-outline-subtle" dir="ltr">
            <div
              className={`h-full rounded-full transition-all ${
                pace.isSafe ? "bg-safe" : "bg-danger"
              }`}
              style={{ width: `${pace.pct}%` }}
            />
          </div>
        </div>

        {/* Saved Reading History */}
        <div className="border-t border-outline-subtle pt-5">
          <h3 className="font-display text-base font-bold text-on-surface">
            Saved Reading History ({sortedReadings.length})
          </h3>
          {sortedReadings.length === 0 ? (
            <p className="mt-2 text-xs text-on-surface-muted">
              No readings saved yet. Snap a photo or click Save Reading to build your daily pace log.
            </p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[420px] text-left text-sm">
                <thead>
                  <tr className="text-xs font-semibold uppercase tracking-wide text-on-surface-muted">
                    <th className="pb-2">Date</th>
                    <th className="pb-2">Reading</th>
                    <th className="pb-2">Source</th>
                    <th className="pb-2">Pace Delta</th>
                    <th className="pb-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-subtle">
                  {sortedReadings.map((rec, idx) => {
                    const prev = sortedReadings[idx + 1];
                    let deltaText = "—";
                    if (prev) {
                      const diffUnits = rec.readingKwh - prev.readingKwh;
                      const diffDays = Math.max(
                        1,
                        (new Date(rec.date).getTime() - new Date(prev.date).getTime()) /
                          86_400_000
                      );
                      deltaText = `${diffUnits >= 0 ? "+" : ""}${(diffUnits / diffDays).toFixed(1)} kWh/d`;
                    }
                    return (
                      <tr key={rec.id}>
                        <td className="py-2.5 text-on-surface-muted tabular-nums">
                          {new Date(rec.date).toLocaleDateString("en-PK", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </td>
                        <td dir="ltr" className="py-2.5 font-bold text-on-surface tabular-nums">
                          {rec.readingKwh.toLocaleString("en-US")} kWh
                        </td>
                        <td className="py-2.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              rec.source === "photo"
                                ? "bg-primary-container text-on-primary-container"
                                : "bg-surface-elevated text-on-surface-muted"
                            }`}
                          >
                            {rec.source}
                          </span>
                        </td>
                        <td dir="ltr" className="py-2.5 font-medium text-on-surface-muted tabular-nums">
                          {deltaText}
                        </td>
                        <td className="py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => onDeleteReading(rec.id)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-surface-elevated text-on-surface-muted hover:bg-danger-container hover:text-danger"
                            aria-label="Delete reading"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Kirayedar Sub-Meter Splitter */}
      <section className="card-surface p-7">
        <div>
          <h2 className="font-display text-xl font-bold text-on-surface">
            {t.meter.splitterTitle}
          </h2>
          <p className="text-sm text-on-surface-muted">{t.meter.splitterSub}</p>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <label className="block">
            <span className="text-xs font-semibold text-on-surface-muted">Main Prev</span>
            <input
              type="number"
              value={mainPrev}
              onChange={(e) => setMainPrev(e.target.value)}
              className="mt-1.5 min-h-12 w-full rounded-[16px] bg-surface-elevated px-4 text-sm font-bold text-on-surface outline-none focus:ring-2 focus:ring-primary tabular-nums"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-on-surface-muted">Main Curr</span>
            <input
              type="number"
              value={mainCurr}
              onChange={(e) => setMainCurr(e.target.value)}
              className="mt-1.5 min-h-12 w-full rounded-[16px] bg-surface-elevated px-4 text-sm font-bold text-on-surface outline-none focus:ring-2 focus:ring-primary tabular-nums"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-on-surface-muted">Sub Prev</span>
            <input
              type="number"
              value={subPrev}
              onChange={(e) => setSubPrev(e.target.value)}
              className="mt-1.5 min-h-12 w-full rounded-[16px] bg-surface-elevated px-4 text-sm font-bold text-on-surface outline-none focus:ring-2 focus:ring-primary tabular-nums"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-on-surface-muted">Sub Curr</span>
            <input
              type="number"
              value={subCurr}
              onChange={(e) => setSubCurr(e.target.value)}
              className="mt-1.5 min-h-12 w-full rounded-[16px] bg-surface-elevated px-4 text-sm font-bold text-on-surface outline-none focus:ring-2 focus:ring-primary tabular-nums"
            />
          </label>
          <label className="block sm:col-span-2 lg:col-span-1">
            <span className="text-xs font-semibold text-on-surface-muted">Total Bill (PKR)</span>
            <input
              type="number"
              value={totalBillInput}
              onChange={(e) => setTotalBillInput(e.target.value)}
              className="mt-1.5 min-h-12 w-full rounded-[16px] bg-surface-elevated px-4 text-sm font-bold text-on-surface outline-none focus:ring-2 focus:ring-primary tabular-nums"
            />
          </label>
        </div>

        {splitResult.error ? (
          <div className="mt-5 rounded-[18px] bg-danger-container px-4 py-3 text-sm font-medium text-on-danger-container">
            {splitResult.error}
          </div>
        ) : (
          splitResult.data && (
            <div className="mt-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-[24px] bg-lcd p-6 text-on-lcd shadow-dock">
                  <p className="text-xs font-semibold uppercase tracking-wide text-white/65">
                    {t.meter.groundFloor}
                  </p>
                  <p dir="ltr" className="mt-2 inline-block font-display text-[36px] font-bold leading-none text-white tabular-nums">
                    Rs {splitResult.data.mainSharePkr.toLocaleString("en-US")}
                  </p>
                  <p dir="ltr" className="mt-2 text-sm text-white/75 tabular-nums">
                    {splitResult.data.mainUnits} kWh ({splitResult.data.mainPercent.toFixed(1)}%)
                  </p>
                </div>

                <div className="rounded-[24px] bg-safe-container p-6 text-on-safe-container">
                  <p className="text-xs font-semibold uppercase tracking-wide text-on-safe-container/75">
                    {t.meter.upperFloor}
                  </p>
                  <p dir="ltr" className="mt-2 inline-block font-display text-[36px] font-bold leading-none text-on-safe-container tabular-nums">
                    Rs {splitResult.data.subSharePkr.toLocaleString("en-US")}
                  </p>
                  <p dir="ltr" className="mt-2 text-sm text-on-safe-container/80 tabular-nums">
                    {splitResult.data.subUnits} kWh ({splitResult.data.subPercent.toFixed(1)}%)
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] bg-surface-elevated p-4">
                <p className="text-sm text-on-surface-muted tabular-nums">
                  {t.meter.blendedRate}:{" "}
                  <strong dir="ltr" className="text-on-surface">
                    Rs {splitResult.data.ratePerUnitEffective.toFixed(2)} / unit
                  </strong>{" "}
                  (<span dir="ltr">{splitResult.data.totalUnits} kWh</span>)
                </p>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-safe px-6 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                >
                  <Share2 className="h-4 w-4" />
                  {t.meter.shareWhatsapp}
                </a>
              </div>
            </div>
          )
        )}
      </section>
    </div>
  );
}
