"use client";

import { useMemo, useState } from "react";
import {
  AirVent,
  Fan,
  Refrigerator,
  Droplets,
  Shirt,
  Lightbulb,
  Minus,
  Plus,
  Sparkles,
  TrendingDown,
} from "lucide-react";
import {
  calculateSlabJumpSavings,
  estimateMonthlyBill,
  type UtilityCode,
} from "@/lib/tariff-engine";
import type { Translations } from "@/lib/i18n";

interface CalcViewProps {
  utility: UtilityCode;
  t: Translations;
}

interface ApplianceItem {
  id: string;
  name: string;
  subtitle: string;
  watts: number;
  qty: number;
  hoursPerDay: number;
  icon: "ac" | "fan" | "fridge" | "motor" | "iron" | "led";
}

const INITIAL_APPLIANCES: ApplianceItem[] = [
  { id: "ac", name: "Inverter AC (1.5 Ton)", subtitle: "1,100 W avg", watts: 1100, qty: 1, hoursPerDay: 4, icon: "ac" },
  { id: "fan", name: "Ceiling Fans", subtitle: "70 W each", watts: 70, qty: 3, hoursPerDay: 12, icon: "fan" },
  { id: "fridge", name: "Inverter Fridge", subtitle: "140 W avg", watts: 140, qty: 1, hoursPerDay: 14, icon: "fridge" },
  { id: "motor", name: "Water Motor (1 HP)", subtitle: "750 W", watts: 750, qty: 1, hoursPerDay: 0.5, icon: "motor" },
  { id: "iron", name: "Electric Iron", subtitle: "1,000 W", watts: 1000, qty: 1, hoursPerDay: 0.5, icon: "iron" },
  { id: "led", name: "LED Lights", subtitle: "12 W each", watts: 12, qty: 6, hoursPerDay: 6, icon: "led" },
];

function renderIcon(kind: ApplianceItem["icon"]) {
  const cls = "h-5 w-5 text-on-surface";
  switch (kind) {
    case "ac":
      return <AirVent className={cls} />;
    case "fan":
      return <Fan className={cls} />;
    case "fridge":
      return <Refrigerator className={cls} />;
    case "motor":
      return <Droplets className={cls} />;
    case "iron":
      return <Shirt className={cls} />;
    case "led":
      return <Lightbulb className={cls} />;
  }
}

export function CalcView({ utility, t }: CalcViewProps) {
  const [items, setItems] = useState<ApplianceItem[]>(INITIAL_APPLIANCES);

  const updateItem = (id: string, patch: Partial<Pick<ApplianceItem, "qty" | "hoursPerDay">>) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const qty = patch.qty !== undefined ? Math.max(0, Math.min(20, patch.qty)) : item.qty;
        const hoursPerDay =
          patch.hoursPerDay !== undefined
            ? Math.max(0, Math.min(24, Math.round(patch.hoursPerDay * 2) / 2))
            : item.hoursPerDay;
        return { ...item, qty, hoursPerDay };
      })
    );
  };

  const monthlyUnits = useMemo(() => {
    const raw = items.reduce((sum, item) => sum + (item.watts * item.qty * item.hoursPerDay * 30) / 1000, 0);
    return Math.round(raw);
  }, [items]);

  const estimate = useMemo(
    () => estimateMonthlyBill(monthlyUnits, { utility }),
    [monthlyUnits, utility]
  );

  const slabSavings = useMemo(
    () => calculateSlabJumpSavings(monthlyUnits, { utility }),
    [monthlyUnits, utility]
  );

  const avgRate = monthlyUnits > 0 ? estimate.totalPayableWithinDueDate / monthlyUnits : 0;

  const topSavings = useMemo(() => {
    const suggestions: Array<{ title: string; detail: string; savedPkr: number }> = [];
    for (const item of items) {
      if (item.qty === 0 || item.hoursPerDay === 0) continue;
      const reductionHours = item.hoursPerDay >= 1 ? 1 : 0.5;
      const deltaUnits = Math.round((item.watts * item.qty * reductionHours * 30) / 1000);
      if (deltaUnits <= 0) continue;
      const reducedBill = estimateMonthlyBill(Math.max(0, monthlyUnits - deltaUnits), { utility });
      const savedPkr = Math.max(0, estimate.totalPayableWithinDueDate - reducedBill.totalPayableWithinDueDate);
      suggestions.push({
        title: `Cut ${item.name} by ${reductionHours} hr/day`,
        detail: `Saves ~${deltaUnits} kWh/month`,
        savedPkr,
      });
    }
    return suggestions.sort((a, b) => b.savedPkr - a.savedPkr).slice(0, 3);
  }, [items, monthlyUnits, estimate.totalPayableWithinDueDate, utility]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-[26px] font-bold tracking-[-0.6px] text-on-surface sm:text-[34px]">
          {t.calc.title}
        </h1>
        <p className="text-sm text-on-surface-muted">{t.calc.subtitle}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Appliance List */}
        <section className="space-y-3 lg:col-span-7">
          {items.map((item) => {
            const itemKwh = Math.round((item.watts * item.qty * item.hoursPerDay * 30) / 1000);
            return (
              <div
                key={item.id}
                className="card-surface flex flex-wrap items-center justify-between gap-4 p-5"
              >
                <div className="flex items-center gap-3.5">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-elevated">
                    {renderIcon(item.icon)}
                  </span>
                  <div>
                    <p className="font-display text-base font-bold text-on-surface">{item.name}</p>
                    <p className="text-xs text-on-surface-muted tabular-nums">
                      {item.subtitle} · {itemKwh} kWh/mo
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  {/* Qty Stepper */}
                  <div className="flex items-center gap-2 rounded-full bg-surface-elevated p-1">
                    <button
                      type="button"
                      onClick={() => updateItem(item.id, { qty: item.qty - 1 })}
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-on-surface shadow-card"
                      aria-label={`Decrease ${item.name} quantity`}
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-8 text-center text-sm font-bold text-on-surface tabular-nums">
                      {item.qty}×
                    </span>
                    <button
                      type="button"
                      onClick={() => updateItem(item.id, { qty: item.qty + 1 })}
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-on-surface shadow-card"
                      aria-label={`Increase ${item.name} quantity`}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Hours Stepper */}
                  <div className="flex items-center gap-2 rounded-full bg-surface-elevated p-1">
                    <button
                      type="button"
                      onClick={() => updateItem(item.id, { hoursPerDay: item.hoursPerDay - 0.5 })}
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-on-surface shadow-card"
                      aria-label={`Decrease ${item.name} hours`}
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-14 text-center text-sm font-bold text-on-surface tabular-nums">
                      {item.hoursPerDay}h/d
                    </span>
                    <button
                      type="button"
                      onClick={() => updateItem(item.id, { hoursPerDay: item.hoursPerDay + 0.5 })}
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-on-surface shadow-card"
                      aria-label={`Increase ${item.name} hours`}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {/* Sticky Charcoal Summary Card */}
        <aside className="space-y-4 lg:col-span-5">
          <div className="rounded-[28px] bg-lcd p-7 text-on-lcd shadow-dock lg:sticky lg:top-24">
            <p className="text-xs font-semibold uppercase tracking-wide text-white/60">
              {t.calc.projectedBill} · {estimate.category}
            </p>
            <p
              dir="ltr"
              className="mt-2 inline-block font-display text-[44px] font-bold leading-none tracking-[-1.2px] text-white tabular-nums"
            >
              Rs {estimate.totalPayableWithinDueDate.toLocaleString("en-US")}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-[18px] bg-white/8 p-4">
                <p className="text-xs text-white/60">{t.calc.monthlyUnits}</p>
                <p dir="ltr" className="mt-1 font-display text-2xl font-bold text-white tabular-nums">
                  {monthlyUnits} kWh
                </p>
              </div>
              <div className="rounded-[18px] bg-white/8 p-4">
                <p className="text-xs text-white/60">{t.calc.avgRate}</p>
                <p dir="ltr" className="mt-1 font-display text-2xl font-bold text-primary tabular-nums">
                  Rs {avgRate.toFixed(1)}
                </p>
              </div>
            </div>

            {slabSavings.targetUnits > 0 && slabSavings.unitsToReduce > 0 && (
              <div className="mt-5 rounded-[20px] bg-primary/18 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <TrendingDown className="h-4 w-4 text-primary" />
                  <span>
                    Reduce {slabSavings.unitsToReduce} kWh → {slabSavings.targetUnits} kWh slab
                  </span>
                </div>
                <p className="mt-1 text-xs text-white/80 tabular-nums">
                  Estimated monthly savings: <strong className="text-white">Rs {slabSavings.savingsPkr.toLocaleString("en-US")}</strong>
                  {slabSavings.crossesProtectedBoundary ? " (restores Protected tier!)" : ""}
                </p>
              </div>
            )}

            {/* Top 3 Money-Saving Changes */}
            <div className="mt-6">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-white/65">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                Top 3 Money-Saving Changes
              </p>
              <ul className="mt-3 space-y-2.5">
                {topSavings.map((s) => (
                  <li
                    key={s.title}
                    className="flex items-center justify-between gap-3 rounded-[16px] bg-white/8 px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-white">{s.title}</p>
                      <p className="text-xs text-white/60">{s.detail}</p>
                    </div>
                    <span className="font-display text-sm font-bold text-[#4ADE80] tabular-nums">
                      -Rs {s.savedPkr.toLocaleString("en-US")}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
