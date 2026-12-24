"use client";

import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Clock,
  Phone,
  MessageSquareText,
  Sun,
  Zap,
  BatteryCharging,
} from "lucide-react";
import { estimateSolarPayback, type ScannedBillData } from "@/lib/tariff-engine";
import {
  buildHourlyTimeline,
  KARACHI_FEEDERS,
  type FeederInfo,
} from "@/lib/mock-feeders";
import { ThemedSelect } from "@/components/ui/ThemedSelect";
import type { Translations } from "@/lib/i18n";

interface SolarViewProps {
  bill: ScannedBillData;
  feeder: FeederInfo;
  t: Translations;
  calcEstimatePkr: number;
  solarSource: "bill" | "calc";
  onChangeSolarSource: (src: "bill" | "calc") => void;
  onSelectFeeder: (feeder: FeederInfo) => void;
}

export function SolarView({
  bill,
  feeder,
  t,
  calcEstimatePkr,
  solarSource,
  onChangeSolarSource,
  onSelectFeeder,
}: SolarViewProps) {
  const [includeUpsCost, setIncludeUpsCost] = useState(false);

  const timeline = useMemo(() => buildHourlyTimeline(feeder), [feeder]);

  const baseMonthlyBill =
    solarSource === "calc"
      ? Math.max(0, Math.round(calcEstimatePkr))
      : Math.max(0, Math.round(bill.printed_charges.total_payable_within_due_date));
  const upsOutageExtra = includeUpsCost ? 3_500 : 0;
  const effectiveMonthlySpend = baseMonthlyBill + upsOutageExtra;

  const solar = useMemo(
    () => estimateSolarPayback(effectiveMonthlySpend),
    [effectiveMonthlySpend]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[26px] font-bold tracking-[-0.6px] text-on-surface sm:text-[34px]">
            {t.solar.title}
          </h1>
          <p className="text-sm text-on-surface-muted">{t.solar.subtitle}</p>
        </div>

        <ThemedSelect
          value={feeder.id}
          ariaLabel="Select Karachi feeder"
          align="right"
          className="w-60"
          buttonClassName="min-h-12 px-5 text-sm"
          options={KARACHI_FEEDERS.map((f) => ({
            value: f.id,
            label: f.name,
            hint: f.isExempt ? "Exempt · 24/7 Power" : `${f.outageWindows.length} daily outages`,
          }))}
          onChange={(id) => {
            const found = KARACHI_FEEDERS.find((f) => f.id === id);
            if (found) onSelectFeeder(found);
          }}
        />
      </div>

      {/* Peak Hours Warning Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] bg-primary-container px-6 py-4 text-on-primary-container">
        <div className="flex items-center gap-3">
          <Clock className="h-5 w-5 text-primary" />
          <p className="text-sm font-semibold">{t.solar.peakStrip}</p>
        </div>
        <span className="rounded-full bg-primary px-3.5 py-1 text-xs font-bold text-on-primary">
          {t.solar.peakBadge}
        </span>
      </div>

      {/* 24-Hour Grid & Peak Timeline */}
      <section className="card-surface p-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-on-surface">
              {t.solar.timelineTitle} · {feeder.name} ({feeder.zone})
            </h2>
            <p className="text-xs text-on-surface-muted">
              {feeder.isExempt
                ? t.solar.exemptSub
                : feeder.outageWindows.map((w) => w.label).join("  ·  ")}
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold text-on-surface-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-safe" /> {t.solar.legendOn}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-primary" /> {t.solar.legendPeak}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-danger" /> {t.solar.legendOut}
            </span>
          </div>
        </div>

        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={timeline} margin={{ top: 10, right: 12, left: -24, bottom: 0 }}>
              <defs>
                <linearGradient id="gridTimelineFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#16A34A" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#16A34A" stopOpacity={0.04} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="hour"
                interval={2}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#6B7280", fontSize: 11 }}
              />
              <YAxis hide domain={[0, 120]} />
              <Tooltip
                formatter={(_value, _name, item) => [
                  (item?.payload as { label?: string })?.label ?? "Status",
                  "Grid",
                ]}
                contentStyle={{
                  backgroundColor: "#18181B",
                  border: "none",
                  borderRadius: "14px",
                  color: "#FFFFFF",
                  fontSize: "12px",
                }}
              />
              <Area
                type="stepAfter"
                dataKey="statusValue"
                stroke="#16A34A"
                strokeWidth={2.5}
                fill="url(#gridTimelineFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Side-by-Side Current Grid Spend vs 5 kW Rooftop Solar */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="card-surface flex flex-col justify-between p-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-surface-elevated px-3.5 py-1.5 text-xs font-semibold text-on-surface">
                <Zap className="h-3.5 w-3.5 text-danger" />
                {t.solar.gridSpend}
              </span>
              <div className="inline-flex rounded-full bg-surface-elevated p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => onChangeSolarSource("bill")}
                  className={`rounded-full px-3 py-1 transition-colors ${
                    solarSource === "bill"
                      ? "bg-lcd text-on-lcd"
                      : "text-on-surface-muted hover:text-on-surface"
                  }`}
                >
                  Latest Bill
                </button>
                <button
                  type="button"
                  onClick={() => onChangeSolarSource("calc")}
                  className={`rounded-full px-3 py-1 transition-colors ${
                    solarSource === "calc"
                      ? "bg-lcd text-on-lcd"
                      : "text-on-surface-muted hover:text-on-surface"
                  }`}
                >
                  Calculator Estimate
                </button>
              </div>
            </div>
            <p dir="ltr" className="mt-4 inline-block font-display text-[40px] font-bold leading-none text-on-surface tabular-nums">
              Rs {effectiveMonthlySpend.toLocaleString("en-US")}
              <span className="ml-1 text-base font-medium text-on-surface-muted">/mo</span>
            </p>
            <p className="mt-2 text-sm text-on-surface-muted tabular-nums">
              {t.solar.annualSpend}: <span dir="ltr">Rs {(effectiveMonthlySpend * 12).toLocaleString("en-US")}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIncludeUpsCost((prev) => !prev)}
            className={`mt-6 inline-flex min-h-12 items-center justify-between rounded-[18px] px-4 text-sm font-semibold transition-colors ${
              includeUpsCost
                ? "bg-warning-container text-on-warning-container"
                : "bg-surface-elevated text-on-surface-muted"
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <BatteryCharging className="h-4 w-4" />
              {t.solar.upsToggle}
            </span>
            <span>{includeUpsCost ? "ON" : "OFF"}</span>
          </button>
        </section>

        <section className="rounded-[28px] bg-safe-container p-7 text-on-safe-container shadow-card">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-surface/80 px-3.5 py-1.5 text-xs font-semibold text-on-safe-container">
              <Sun className="h-3.5 w-3.5 text-safe" />
              {t.solar.solarTitle}
            </span>
          </div>
          <p dir="ltr" className="mt-4 inline-block font-display text-[40px] font-bold leading-none text-on-safe-container tabular-nums">
            {solar.paybackYearsMin.toFixed(1)}–{solar.paybackYearsMax.toFixed(1)} yrs
          </p>
          <p className="mt-2 text-sm font-medium text-on-safe-container/85 tabular-nums">
            <span dir="ltr">~Rs {solar.estimatedMonthlySavingsPkr.toLocaleString("en-US")}/mo</span> · <span dir="ltr">Rs 700k–1.1M</span>
          </p>
          <p className="mt-4 rounded-[18px] bg-surface/70 p-3.5 text-xs leading-relaxed text-on-safe-container">
            {solar.notes}
          </p>
        </section>
      </div>

      {/* Emergency Strip */}
      <div className="grid gap-4 sm:grid-cols-2">
        <a
          href="tel:118"
          className="card-surface flex min-h-16 items-center justify-between p-5 transition-colors hover:bg-danger-container"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-danger-container text-danger">
              <Phone className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-base font-bold text-on-surface">{t.solar.helplineTitle}</p>
              <p className="text-xs text-on-surface-muted">{t.solar.helplineSub}</p>
            </div>
          </div>
          <span dir="ltr" className="text-sm font-bold text-danger tabular-nums">tel:118</span>
        </a>

        <div className="card-surface flex min-h-16 items-center justify-between p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-container text-primary">
              <MessageSquareText className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-base font-bold text-on-surface">{t.solar.smsTitle}</p>
              <p className="text-xs text-on-surface-muted">{t.solar.smsSub}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
