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

interface SolarViewProps {
  bill: ScannedBillData;
  feeder: FeederInfo;
  onSelectFeeder: (feeder: FeederInfo) => void;
}

export function SolarView({ bill, feeder, onSelectFeeder }: SolarViewProps) {
  const [includeUpsCost, setIncludeUpsCost] = useState(false);

  const timeline = useMemo(() => buildHourlyTimeline(feeder), [feeder]);

  const baseMonthlyBill = Math.max(
    Math.round(bill.printed_charges.total_payable_within_due_date),
    12_000
  );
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
            Outage Schedule, Peak Hours & Solar ROI
          </h1>
          <p className="text-sm text-on-surface-muted">
            24-hour feeder timeline and 5 kW rooftop solar payback estimate.
          </p>
        </div>

        <select
          value={feeder.id}
          onChange={(e) => {
            const found = KARACHI_FEEDERS.find((f) => f.id === e.target.value);
            if (found) onSelectFeeder(found);
          }}
          className="min-h-12 rounded-full bg-surface px-5 text-sm font-semibold text-on-surface shadow-card outline-none"
          aria-label="Select Karachi feeder"
        >
          {KARACHI_FEEDERS.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name} ({f.isExempt ? "Exempt" : `${f.outageWindows.length} outages`})
            </option>
          ))}
        </select>
      </div>

      {/* Peak Hours Warning Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] bg-primary-container px-6 py-4 text-on-primary-container">
        <div className="flex items-center gap-3">
          <Clock className="h-5 w-5 text-primary" />
          <p className="text-sm font-semibold">
            Peak Hours: 6:00 PM – 10:00 PM · Avoid running AC, iron, or water motor during peak tariff.
          </p>
        </div>
        <span className="rounded-full bg-primary px-3.5 py-1 text-xs font-bold text-on-primary">
          Peak Tariff
        </span>
      </div>

      {/* 24-Hour Grid & Peak Timeline */}
      <section className="card-surface p-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-on-surface">
              24-Hour Timeline · {feeder.name} ({feeder.zone})
            </h2>
            <p className="text-xs text-on-surface-muted">
              {feeder.isExempt
                ? "Load-shedding exempt feeder (24/7 grid supply)."
                : feeder.outageWindows.map((w) => w.label).join("  ·  ")}
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold text-on-surface-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-safe" /> ON
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-primary" /> Peak
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-danger" /> Outage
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
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-surface-elevated px-3.5 py-1.5 text-xs font-semibold text-on-surface">
                <Zap className="h-3.5 w-3.5 text-danger" />
                Current Grid Spend
              </span>
            </div>
            <p className="mt-4 font-display text-[40px] font-bold leading-none text-on-surface tabular-nums">
              Rs {effectiveMonthlySpend.toLocaleString("en-US")}
              <span className="ml-1 text-base font-medium text-on-surface-muted">/mo</span>
            </p>
            <p className="mt-2 text-sm text-on-surface-muted tabular-nums">
              Annual spend: Rs {(effectiveMonthlySpend * 12).toLocaleString("en-US")}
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
              Include UPS / Generator Cost (+Rs 3,500/mo)
            </span>
            <span>{includeUpsCost ? "ON" : "OFF"}</span>
          </button>
        </section>

        <section className="rounded-[28px] bg-safe-container p-7 text-on-safe-container shadow-card">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-surface/80 px-3.5 py-1.5 text-xs font-semibold text-on-safe-container">
              <Sun className="h-3.5 w-3.5 text-safe" />
              5 kW Rooftop Solar (On-Grid)
            </span>
          </div>
          <p className="mt-4 font-display text-[40px] font-bold leading-none text-on-safe-container tabular-nums">
            {solar.paybackYearsMin.toFixed(1)}–{solar.paybackYearsMax.toFixed(1)} yrs
          </p>
          <p className="mt-2 text-sm font-medium text-on-safe-container/85 tabular-nums">
            Saves ~Rs {solar.estimatedMonthlySavingsPkr.toLocaleString("en-US")}/mo · System Rs 700k–1.1M (no battery)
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
              <p className="font-display text-base font-bold text-on-surface">118 Helpline</p>
              <p className="text-xs text-on-surface-muted">Tap to call power complaint desk</p>
            </div>
          </div>
          <span className="text-sm font-bold text-danger tabular-nums">tel:118</span>
        </a>

        <div className="card-surface flex min-h-16 items-center justify-between p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-container text-primary">
              <MessageSquareText className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-base font-bold text-on-surface">8119 Free SMS Alerts</p>
              <p className="text-xs text-on-surface-muted">
                Text your Account # to <strong>8119</strong> for outage updates
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
