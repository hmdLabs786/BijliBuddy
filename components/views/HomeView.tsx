"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Bell,
  BellOff,
  Camera,
  Gauge,
  Split,
  Volume2,
  ShieldCheck,
  AlertTriangle,
  Zap,
} from "lucide-react";
import type { AuditResult, ScannedBillData } from "@/lib/tariff-engine";
import {
  findFeederByName,
  getFeederStatusAt,
  getNextEventCountdown,
  type FeederInfo,
} from "@/lib/mock-feeders";
import { speakText } from "@/lib/api-client";
import type { ExplainLanguage } from "@/lib/validation";
import type { Translations } from "@/lib/i18n";
import type { MeterReadingRecord, SavedBillRecord } from "@/lib/store";

export type AppTab = "home" | "scan" | "meter" | "calc" | "solar";

interface HomeViewProps {
  bill: ScannedBillData;
  audit: AuditResult;
  feeder: FeederInfo;
  language: ExplainLanguage;
  t: Translations;
  savedBills: SavedBillRecord[];
  meterReadings: MeterReadingRecord[];
  onOpenRecords: () => void;
  onNavigate: (tab: AppTab) => void;
}

const SEVEN_DAY_TREND = [
  { label: "Mon", units: 6.2 },
  { label: "Tue", units: 5.8 },
  { label: "Wed", units: 7.4 },
  { label: "Thu", units: 6.1 },
  { label: "Fri", units: 5.9 },
  { label: "Sat", units: 6.8 },
  { label: "Sun", units: 5.5 },
];

export function HomeView({
  bill,
  audit,
  feeder,
  language,
  t,
  savedBills,
  meterReadings,
  onOpenRecords,
  onNavigate,
}: HomeViewProps) {
  const [prepReminder, setPrepReminder] = useState(true);
  const [chartRange, setChartRange] = useState<"7d" | "6m">("6m");
  const [now, setNow] = useState<Date>(() => new Date());
  const [voiceActive, setVoiceActive] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const activeFeeder = useMemo(
    () => feeder ?? findFeederByName(bill.feeder_name),
    [feeder, bill.feeder_name]
  );

  const status = getFeederStatusAt(activeFeeder, now);
  const nextEvent = getNextEventCountdown(activeFeeder, now);

  const protectedPct = Math.min(100, Math.round((bill.units_consumed_kwh / 200) * 100));
  const arcRadius = 74;
  const arcCirc = Math.PI * arcRadius;
  const arcDashOffset = arcCirc * (1 - protectedPct / 100);

  const sixMonthData = useMemo(() => {
    const labels = ["M-6", "M-5", "M-4", "M-3", "M-2", "M-1"];
    const hist = bill.previous_6_months_units.slice(-6).map((u, idx) => ({
      label: labels[idx] ?? `M${idx + 1}`,
      units: u,
    }));
    hist.push({ label: "Now", units: bill.units_consumed_kwh });
    return hist;
  }, [bill]);

  const chartData = chartRange === "6m" ? sixMonthData : SEVEN_DAY_TREND;

  const totalPkr = Math.round(bill.printed_charges.total_payable_within_due_date);
  const isSafe = audit.isProtectedEligible;
  const remainingToCliff = Math.max(0, 200 - bill.units_consumed_kwh);

  const handleVoiceReadout = () => {
    const text =
      language === "ur"
        ? `السلام علیکم۔ آپ کا اندازاً بجلی بل ${totalPkr} روپے ہے۔ اس مہینے ${bill.units_consumed_kwh} یونٹس استعمال ہوئے ہیں۔`
        : language === "en"
          ? `Assalam-o-Alaikum. Your current ${bill.utility} bill is Rs ${totalPkr.toLocaleString("en-US")} for ${bill.units_consumed_kwh} units. ${isSafe ? `${remainingToCliff} units left in your Protected limit.` : "Protected status is currently broken due to a prior spike."}`
          : `Assalam-o-Alaikum. Aap ka ${bill.utility} bill Rs ${totalPkr} hai aur ${bill.units_consumed_kwh} units chal chuke hain. ${isSafe ? `${remainingToCliff} units baaqi hain Protected limit ke andar.` : "Pichle spike ki wajah se Protected limit toot gayi thi."}`;
    speakText(text, language);
    setVoiceActive(true);
    setTimeout(() => setVoiceActive(false), 3500);
  };

  return (
    <div className="space-y-6">
      {/* Greeting & Feeder Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-on-surface-muted">
            {t.home.greeting} · {bill.utility} ({activeFeeder.name})
          </p>
          <h1 className="mt-1 font-display text-[26px] font-bold leading-8 tracking-[-0.6px] text-on-surface sm:text-[34px] sm:leading-10 sm:tracking-[-0.9px]">
            {isSafe
              ? `${t.home.safePrefix} — `
              : `${t.home.attentionPrefix} — `}
            <span dir="ltr" className="inline-block tabular-nums">
              Rs {totalPkr.toLocaleString("en-US")}
            </span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`inline-flex min-h-12 items-center gap-2 rounded-full px-4 text-sm font-semibold ${
              status === "OUT"
                ? "bg-danger-container text-on-danger-container"
                : status === "PEAK"
                  ? "bg-warning-container text-on-warning-container"
                  : "bg-safe-container text-on-safe-container"
            }`}
          >
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                status === "OUT"
                  ? "bg-danger"
                  : status === "PEAK"
                    ? "bg-warning"
                    : "bg-safe"
              }`}
            />
            {status === "OUT"
              ? t.status.powerOut
              : status === "PEAK"
                ? t.status.peakOn
                : t.status.powerOn}
          </span>

          <button
            type="button"
            onClick={() => setPrepReminder((prev) => !prev)}
            className={`inline-flex min-h-12 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors ${
              prepReminder
                ? "bg-surface text-on-surface shadow-card"
                : "bg-surface-elevated text-on-surface-muted"
            }`}
          >
            {prepReminder ? (
              <Bell className="h-4 w-4 text-primary" />
            ) : (
              <BellOff className="h-4 w-4" />
            )}
            <span>{t.status.prepReminder}</span>
          </button>
        </div>
      </div>

      {/* Main 12-Col Bento Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Hero Charcoal Card */}
        <section className="flex flex-col justify-between rounded-[28px] bg-lcd p-7 text-on-lcd shadow-dock lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-white/65">
                {bill.billing_month} · <span dir="ltr">****{bill.account_number_last4}</span>
              </p>
              <p
                dir="ltr"
                className="mt-2 inline-block font-display text-[38px] font-bold leading-[42px] tracking-[-1.1px] text-white sm:text-[52px] sm:leading-[56px] sm:tracking-[-1.5px] tabular-nums"
              >
                Rs {totalPkr.toLocaleString("en-US")}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3.5 py-2 text-xs font-semibold text-white">
              <Zap className="h-3.5 w-3.5 text-primary" />
              {t.home.duePrefix} <span dir="ltr">{bill.due_date}</span> · {t.home.avoidLate}
            </span>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-[20px] bg-white/8 p-4">
              <p className="text-xs font-medium text-white/65">
                {activeFeeder.isExempt
                  ? t.home.exemptFeeder
                  : nextEvent.isOutNow
                    ? t.home.powerReturnsIn
                    : t.home.nextOutage}
              </p>
              <p
                dir="ltr"
                className="mt-1 inline-block font-display text-[32px] font-bold leading-9 tracking-[-0.8px] text-white tabular-nums"
              >
                {nextEvent.countdown}
              </p>
            </div>
            <div className="rounded-[20px] bg-white/8 p-4">
              <p className="text-xs font-medium text-white/65">{t.home.lateFeeRisk}</p>
              <p
                dir="ltr"
                className="mt-1 inline-block font-display text-[32px] font-bold leading-9 tracking-[-0.8px] text-primary tabular-nums"
              >
                +Rs {Math.round(audit.latePaymentCheck.surcharge5).toLocaleString("en-US")}
              </p>
            </div>
          </div>
        </section>

        {/* Protected Cliff Radar Card */}
        <section className="card-surface flex flex-col justify-between p-7 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-on-surface">
                {t.home.radarTitle}
              </h2>
              <p className="text-xs text-on-surface-muted">{t.home.radarSub}</p>
            </div>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold ${
                isSafe
                  ? "bg-safe-container text-on-safe-container"
                  : "bg-danger-container text-on-danger-container"
              }`}
            >
              {isSafe ? (
                <ShieldCheck className="h-3.5 w-3.5 text-safe" />
              ) : (
                <AlertTriangle className="h-3.5 w-3.5 text-danger" />
              )}
              {isSafe ? t.status.protected : t.status.unprotected}
            </span>
          </div>

          <div className="my-4 flex flex-col items-center">
            <svg viewBox="0 0 180 105" className="w-56 overflow-visible">
              <path
                d="M 16 90 A 74 74 0 0 1 164 90"
                fill="none"
                stroke="#F0EDE6"
                strokeWidth="16"
                strokeLinecap="round"
              />
              <path
                d="M 16 90 A 74 74 0 0 1 164 90"
                fill="none"
                stroke={isSafe ? "#FF5A1F" : "#EF4444"}
                strokeWidth="16"
                strokeLinecap="round"
                strokeDasharray={arcCirc}
                strokeDashoffset={arcDashOffset}
              />
            </svg>
            <div className="-mt-12 text-center">
              <p
                dir="ltr"
                className="font-display text-[32px] font-bold leading-9 text-on-surface tabular-nums"
              >
                {bill.units_consumed_kwh} / 200
              </p>
              <p className="text-xs font-medium text-on-surface-muted">{t.home.kwhThisCycle}</p>
            </div>
          </div>

          {/* Segmented Bar */}
          <div className="space-y-2">
            <div className="grid grid-cols-10 gap-1.5" dir="ltr">
              {Array.from({ length: 10 }).map((_, idx) => {
                const filled = idx < Math.ceil(protectedPct / 10);
                return (
                  <div
                    key={idx}
                    className={`h-2.5 rounded-full transition-colors ${
                      filled
                        ? isSafe
                          ? "bg-primary"
                          : "bg-danger"
                        : "bg-outline-subtle"
                    }`}
                  />
                );
              })}
            </div>
            <p className="text-xs text-on-surface-muted">
              {isSafe
                ? t.home.headroomText(remainingToCliff)
                : audit.protectedBrokenByUnits
                  ? t.home.spikeText(audit.protectedBrokenByUnits)
                  : t.home.exceededText}
            </p>
          </div>
        </section>
      </div>

      {/* 4 Quick Action Tiles */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate("scan")}
          className="card-surface flex min-h-24 flex-col items-start justify-between p-5 text-start transition-transform hover:-translate-y-0.5"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-container text-on-primary-container">
            <Camera className="h-5 w-5 text-primary" />
          </span>
          <span className="mt-3 font-display text-base font-semibold text-on-surface">
            {t.home.quickScan}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("meter")}
          className="card-surface flex min-h-24 flex-col items-start justify-between p-5 text-start transition-transform hover:-translate-y-0.5"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-scanner text-on-scanner">
            <Gauge className="h-5 w-5 text-scanner-deep" />
          </span>
          <span className="mt-3 font-display text-base font-semibold text-on-surface">
            {t.home.quickMeter}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("meter")}
          className="card-surface flex min-h-24 flex-col items-start justify-between p-5 text-start transition-transform hover:-translate-y-0.5"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-safe-container text-on-safe-container">
            <Split className="h-5 w-5 text-safe" />
          </span>
          <span className="mt-3 font-display text-base font-semibold text-on-surface">
            {t.home.quickSplit}
          </span>
        </button>

        <button
          type="button"
          onClick={handleVoiceReadout}
          className={`flex min-h-24 flex-col items-start justify-between rounded-[24px] p-5 text-start shadow-card transition-all hover:-translate-y-0.5 ${
            voiceActive ? "bg-primary text-on-primary" : "bg-surface text-on-surface"
          }`}
        >
          <span
            className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
              voiceActive ? "bg-white/25" : "bg-warning-container"
            }`}
          >
            <Volume2 className={`h-5 w-5 ${voiceActive ? "text-on-primary" : "text-warning"}`} />
          </span>
          <span className="mt-3 font-display text-base font-semibold">
            {voiceActive ? t.home.speaking : t.home.quickVoice}
          </span>
        </button>
      </div>

      {/* Consumption Trend Chart */}
      <section className="card-surface p-7">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-on-surface">
              {t.home.trendTitle}
            </h2>
            <p className="text-sm text-on-surface-muted">
              {chartRange === "6m" ? t.home.trendSub6m : t.home.trendSub7d}
            </p>
          </div>
          <div className="inline-flex rounded-full bg-surface-elevated p-1">
            <button
              type="button"
              onClick={() => setChartRange("7d")}
              className={`min-h-10 rounded-full px-4 text-sm font-semibold transition-colors ${
                chartRange === "7d"
                  ? "bg-lcd text-on-lcd"
                  : "text-on-surface-muted hover:text-on-surface"
              }`}
            >
              {t.home.range7d}
            </button>
            <button
              type="button"
              onClick={() => setChartRange("6m")}
              className={`min-h-10 rounded-full px-4 text-sm font-semibold transition-colors ${
                chartRange === "6m"
                  ? "bg-lcd text-on-lcd"
                  : "text-on-surface-muted hover:text-on-surface"
              }`}
            >
              {t.home.range6m}
            </button>
          </div>
        </div>

        <div className="h-64 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="bijliOrangeFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF5A1F" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#FF5A1F" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#6B7280", fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#6B7280", fontSize: 12 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#18181B",
                  border: "none",
                  borderRadius: "16px",
                  color: "#FFFFFF",
                  fontSize: "13px",
                }}
              />
              {chartRange === "6m" && (
                <ReferenceLine
                  y={200}
                  stroke="#16A34A"
                  strokeDasharray="6 4"
                  label={{
                    value: t.home.shieldLabel,
                    position: "insideTopRight",
                    fill: "#14532D",
                    fontSize: 11,
                  }}
                />
              )}
              <Area
                type="monotone"
                dataKey="units"
                stroke="#FF5A1F"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#bijliOrangeFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Live Saved Records Card */}
      <section className="card-surface p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-on-surface">
              Saved Records
            </h2>
            <p className="text-xs text-on-surface-muted">
              Stored locally in your browser · {savedBills.length} bills · {meterReadings.length} meter readings
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenRecords}
            className="min-h-10 rounded-full bg-surface-elevated px-4 text-xs font-bold text-on-surface transition-colors hover:bg-primary-container"
          >
            Manage My Records
          </button>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="rounded-[20px] bg-surface-elevated p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-on-surface-muted">
              Recent Bills
            </p>
            {savedBills.length === 0 ? (
              <p className="mt-2 text-xs text-on-surface-muted">
                No saved bills yet. Scan a bill to add it here.
              </p>
            ) : (
              <ul className="mt-2.5 space-y-2">
                {savedBills.slice(0, 3).map((rec) => (
                  <li
                    key={rec.id}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="font-medium text-on-surface">
                      {rec.billingMonth} · {rec.units} kWh
                      {rec.isSample && (
                        <span className="ml-1.5 rounded-full bg-warning-container px-2 py-0.5 text-[10px] font-bold text-on-warning-container">
                          Sample
                        </span>
                      )}
                    </span>
                    <span dir="ltr" className="font-bold text-on-surface tabular-nums">
                      Rs {rec.printedTotalPkr.toLocaleString("en-US")}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-[20px] bg-surface-elevated p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-on-surface-muted">
              Recent Meter Readings
            </p>
            {meterReadings.length === 0 ? (
              <p className="mt-2 text-xs text-on-surface-muted">
                No meter readings logged yet. Open Meter tab to snap a photo or enter digits.
              </p>
            ) : (
              <ul className="mt-2.5 space-y-2">
                {meterReadings
                  .slice()
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .slice(0, 3)
                  .map((r) => (
                    <li
                      key={r.id}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="text-on-surface-muted tabular-nums">
                        {new Date(r.date).toLocaleDateString("en-PK", {
                          day: "2-digit",
                          month: "short",
                        })}{" "}
                        · {r.source}
                      </span>
                      <span dir="ltr" className="font-bold text-on-surface tabular-nums">
                        {r.readingKwh.toLocaleString("en-US")} kWh
                      </span>
                    </li>
                  ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
