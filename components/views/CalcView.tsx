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
  Trash2,
  Power,
  Send,
  Plug,
  X,
} from "lucide-react";
import {
  calculateSlabJumpSavings,
  estimateMonthlyBill,
  type UtilityCode,
} from "@/lib/tariff-engine";
import {
  APPLIANCE_PRESETS,
  computeApplianceMonthlyUnits,
  generateId,
  type ApplianceIconKind,
  type ApplianceItem,
} from "@/lib/store";
import {
  postOptimizePlan,
  type OptimizePlanResponse,
} from "@/lib/api-client";
import type { Translations } from "@/lib/i18n";

interface CalcViewProps {
  utility: UtilityCode;
  t: Translations;
  appliances: ApplianceItem[];
  isProtectedEligible: boolean;
  onChangeAppliances: (next: ApplianceItem[]) => void;
  onSyncToSolar: () => void;
}

function renderIcon(kind: ApplianceIconKind) {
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
    default:
      return <Plug className={cls} />;
  }
}

export function CalcView({
  utility,
  t,
  appliances,
  isProtectedEligible,
  onChangeAppliances,
  onSyncToSolar,
}: CalcViewProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [newWatts, setNewWatts] = useState("1200");
  const [newQty, setNewQty] = useState("1");
  const [newHours, setNewHours] = useState("1");
  const [newIcon, setNewIcon] = useState<ApplianceIconKind>("custom");
  const [syncedToast, setSyncedToast] = useState(false);
  const [aiPlan, setAiPlan] = useState<OptimizePlanResponse | null>(null);
  const [optimizing, setOptimizing] = useState(false);

  const updateItem = (id: string, patch: Partial<ApplianceItem>) => {
    onChangeAppliances(
      appliances.map((item) => {
        if (item.id !== id) return item;
        const qty =
          patch.qty !== undefined ? Math.max(0, Math.min(50, patch.qty)) : item.qty;
        const hoursPerDay =
          patch.hoursPerDay !== undefined
            ? Math.max(0, Math.min(24, Math.round(patch.hoursPerDay * 2) / 2))
            : item.hoursPerDay;
        const watts =
          patch.watts !== undefined
            ? Math.max(0, Math.min(25_000, patch.watts))
            : item.watts;
        return { ...item, ...patch, qty, hoursPerDay, watts };
      })
    );
  };

  const deleteItem = (id: string) => {
    onChangeAppliances(appliances.filter((a) => a.id !== id));
  };

  const addAppliance = (preset?: {
    name: string;
    watts: number;
    qty: number;
    hoursPerDay: number;
    icon: ApplianceIconKind;
  }) => {
    const item: ApplianceItem = preset
      ? {
          id: generateId("app"),
          name: preset.name,
          watts: preset.watts,
          qty: preset.qty,
          hoursPerDay: preset.hoursPerDay,
          enabled: true,
          icon: preset.icon,
        }
      : {
          id: generateId("app"),
          name: newName.trim() || "Custom Appliance",
          watts: Math.max(1, Number(newWatts) || 100),
          qty: Math.max(1, Number(newQty) || 1),
          hoursPerDay: Math.max(0.5, Math.min(24, Number(newHours) || 1)),
          enabled: true,
          icon: newIcon,
        };

    onChangeAppliances([...appliances, item]);
    if (!preset) {
      setNewName("");
      setNewWatts("1200");
      setNewQty("1");
      setNewHours("1");
      setNewIcon("custom");
      setShowAdd(false);
    }
  };

  const monthlyUnits = useMemo(
    () => computeApplianceMonthlyUnits(appliances),
    [appliances]
  );

  const simCategory =
    monthlyUnits <= 200 && isProtectedEligible ? "protected" : "unprotected";

  const estimate = useMemo(
    () => estimateMonthlyBill(monthlyUnits, { utility, category: simCategory }),
    [monthlyUnits, utility, simCategory]
  );

  const slabSavings = useMemo(
    () => calculateSlabJumpSavings(monthlyUnits, { utility }),
    [monthlyUnits, utility]
  );

  const avgRate = monthlyUnits > 0 ? estimate.totalPayableWithinDueDate / monthlyUnits : 0;

  const topSavings = useMemo(() => {
    const suggestions: Array<{ title: string; detail: string; savedPkr: number }> = [];
    for (const item of appliances) {
      if (!item.enabled || item.qty === 0 || item.hoursPerDay === 0) continue;
      const reductionHours = item.hoursPerDay >= 1 ? 1 : 0.5;
      const deltaUnits = Math.round((item.watts * item.qty * reductionHours * 30) / 1000);
      if (deltaUnits <= 0) continue;
      const reducedBill = estimateMonthlyBill(Math.max(0, monthlyUnits - deltaUnits), { utility });
      const savedPkr = Math.max(
        0,
        estimate.totalPayableWithinDueDate - reducedBill.totalPayableWithinDueDate
      );
      suggestions.push({
        title: `Cut ${item.name} by ${reductionHours} hr/day`,
        detail: `Saves ~${deltaUnits} kWh/month`,
        savedPkr,
      });
    }
    return suggestions.sort((a, b) => b.savedPkr - a.savedPkr).slice(0, 3);
  }, [appliances, monthlyUnits, estimate.totalPayableWithinDueDate, utility]);

  const handleSync = () => {
    onSyncToSolar();
    setSyncedToast(true);
    setTimeout(() => setSyncedToast(false), 2200);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[26px] font-bold tracking-[-0.6px] text-on-surface sm:text-[34px]">
            {t.calc.title}
          </h1>
          <p className="text-sm text-on-surface-muted">{t.calc.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-on-primary shadow-card transition-opacity hover:opacity-90"
        >
          {showAdd ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showAdd ? "Close Form" : "+ Add Custom Appliance"}
        </button>
      </div>

      {/* Add Custom Appliance Inline Panel */}
      {showAdd && (
        <section className="card-surface p-6 space-y-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-on-surface-muted">
              Quick Presets
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {APPLIANCE_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => addAppliance(preset)}
                  className="min-h-10 rounded-full bg-surface-elevated px-4 text-xs font-semibold text-on-surface transition-colors hover:bg-primary-container"
                >
                  + {preset.name} ({preset.watts}W)
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 border-t border-outline-subtle pt-4 sm:grid-cols-2 lg:grid-cols-5">
            <label className="block lg:col-span-2">
              <span className="text-xs font-semibold text-on-surface-muted">Appliance Name</span>
              <input
                type="text"
                placeholder="e.g. Deep Freezer"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-[14px] bg-surface-elevated px-3.5 text-sm font-medium text-on-surface outline-none focus:ring-2 focus:ring-primary"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-on-surface-muted">Watts (W)</span>
              <input
                type="number"
                min={1}
                value={newWatts}
                onChange={(e) => setNewWatts(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-[14px] bg-surface-elevated px-3.5 text-sm font-bold text-on-surface outline-none focus:ring-2 focus:ring-primary tabular-nums"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-on-surface-muted">Qty / Hrs</span>
              <div className="mt-1 flex gap-2">
                <input
                  type="number"
                  min={1}
                  value={newQty}
                  onChange={(e) => setNewQty(e.target.value)}
                  className="min-h-11 w-1/2 rounded-[14px] bg-surface-elevated px-2.5 text-center text-sm font-bold text-on-surface outline-none tabular-nums"
                />
                <input
                  type="number"
                  min={0.5}
                  step={0.5}
                  value={newHours}
                  onChange={(e) => setNewHours(e.target.value)}
                  className="min-h-11 w-1/2 rounded-[14px] bg-surface-elevated px-2.5 text-center text-sm font-bold text-on-surface outline-none tabular-nums"
                />
              </div>
            </label>
            <div className="flex items-end">
              <button
                type="button"
                onClick={() => addAppliance()}
                className="min-h-11 w-full rounded-full bg-lcd px-4 text-sm font-semibold text-on-lcd"
              >
                Add Item
              </button>
            </div>
          </div>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Editable Appliance List */}
        <section className="space-y-3 lg:col-span-7">
          {appliances.length === 0 && (
            <div className="card-surface p-8 text-center text-sm text-on-surface-muted">
              No appliances yet. Click <strong>+ Add Custom Appliance</strong> above to start calculating.
            </div>
          )}

          {appliances.map((item) => {
            const itemKwh = item.enabled
              ? Math.round((item.watts * item.qty * item.hoursPerDay * 30) / 1000)
              : 0;
            return (
              <div
                key={item.id}
                className={`card-surface space-y-3 p-5 transition-opacity ${
                  item.enabled ? "opacity-100" : "opacity-60"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-surface-elevated">
                      {renderIcon(item.icon)}
                    </span>
                    <div className="min-w-0 flex-1 space-y-1">
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => updateItem(item.id, { name: e.target.value })}
                        aria-label="Appliance name"
                        className="w-full bg-transparent font-display text-base font-bold text-on-surface outline-none focus:rounded-lg focus:bg-surface-elevated focus:px-2"
                      />
                      <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-muted">
                        <label className="inline-flex items-center gap-1 rounded-full bg-surface-elevated px-2.5 py-0.5">
                          <input
                            type="number"
                            min={1}
                            value={item.watts}
                            onChange={(e) =>
                              updateItem(item.id, { watts: Number(e.target.value) || 0 })
                            }
                            aria-label={`${item.name} wattage`}
                            className="w-14 bg-transparent text-right font-semibold text-on-surface outline-none tabular-nums"
                          />
                          <span>W</span>
                        </label>
                        <span dir="ltr" className="tabular-nums font-medium">
                          {itemKwh} kWh/mo
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateItem(item.id, { enabled: !item.enabled })}
                      title={item.enabled ? "Turn off in calculation" : "Turn on in calculation"}
                      className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                        item.enabled
                          ? "bg-safe-container text-safe"
                          : "bg-surface-elevated text-on-surface-muted"
                      }`}
                    >
                      <Power className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteItem(item.id)}
                      title="Delete appliance"
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-elevated text-on-surface-muted transition-colors hover:bg-danger-container hover:text-danger"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {/* Qty Stepper */}
                  <div className="flex items-center gap-1.5 rounded-full bg-surface-elevated p-1">
                    <button
                      type="button"
                      onClick={() => updateItem(item.id, { qty: item.qty - 1 })}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-surface text-on-surface shadow-card"
                      aria-label={`Decrease ${item.name} quantity`}
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span dir="ltr" className="min-w-8 text-center text-xs font-bold text-on-surface tabular-nums">
                      {item.qty}×
                    </span>
                    <button
                      type="button"
                      onClick={() => updateItem(item.id, { qty: item.qty + 1 })}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-surface text-on-surface shadow-card"
                      aria-label={`Increase ${item.name} quantity`}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Hours Stepper */}
                  <div className="flex items-center gap-1.5 rounded-full bg-surface-elevated p-1">
                    <button
                      type="button"
                      onClick={() => updateItem(item.id, { hoursPerDay: item.hoursPerDay - 0.5 })}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-surface text-on-surface shadow-card"
                      aria-label={`Decrease ${item.name} hours`}
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span dir="ltr" className="min-w-12 text-center text-xs font-bold text-on-surface tabular-nums">
                      {item.hoursPerDay}h/d
                    </span>
                    <button
                      type="button"
                      onClick={() => updateItem(item.id, { hoursPerDay: item.hoursPerDay + 0.5 })}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-surface text-on-surface shadow-card"
                      aria-label={`Increase ${item.name} hours`}
                    >
                      <Plus className="h-3.5 w-3.5" />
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
              {t.calc.projectedBill} ·{" "}
              <span className={simCategory === "protected" ? "text-[#4ADE80]" : "text-primary"}>
                {simCategory === "protected" ? "PROTECTED" : "UNPROTECTED"}
              </span>
            </p>
            <p className="mt-1 text-xs text-white/70">
              {monthlyUnits > 200
                ? `${monthlyUnits} kWh — above 200-unit limit (Unprotected rate)`
                : isProtectedEligible
                  ? `${monthlyUnits} kWh — within 200-unit limit (Protected rate)`
                  : `Prior 6-month spike broke Protected eligibility (Unprotected rate)`}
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

            <div className="mt-5 grid gap-2.5">
              <button
                type="button"
                onClick={handleSync}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-on-primary transition-opacity hover:opacity-90"
              >
                <Send className="h-4 w-4" />
                {syncedToast ? "Synced to Solar & Home ✓" : "Send to Solar & Home"}
              </button>

              <button
                type="button"
                disabled={optimizing}
                onClick={async () => {
                  setOptimizing(true);
                  try {
                    const res = await postOptimizePlan({
                      utility,
                      appliances: appliances.map((a) => ({
                        name: a.name,
                        watts: a.watts,
                        qty: a.qty,
                        hoursPerDay: a.hoursPerDay,
                        enabled: a.enabled,
                      })),
                      targetSavingsPkr: slabSavings.savingsPkr || undefined,
                    });
                    setAiPlan(res);
                  } finally {
                    setOptimizing(false);
                  }
                }}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-white/12 px-5 text-xs font-bold text-white transition-colors hover:bg-white/20 disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4 text-primary" />
                {optimizing ? "Generating Plan…" : "Generate AI Savings Plan"}
              </button>
            </div>

            {aiPlan && (
              <div className="mt-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-sm font-bold text-white">
                    {aiPlan.headline}
                  </p>
                  <span className="shrink-0 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold text-white/90">
                    {aiPlan.source === "gemini" ? "Gemini AI" : "Offline"}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {aiPlan.steps.map((st, idx) => (
                    <div
                      key={`${st.title}-${idx}`}
                      className="rounded-[18px] bg-white/10 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-on-primary">
                            {idx + 1}
                          </span>
                          <p className="truncate font-display text-sm font-bold text-white">
                            {st.title.replace(/^[-•\s]+/, "")}
                          </p>
                        </div>
                        {st.impactPkr > 0 && (
                          <span
                            dir="ltr"
                            className="shrink-0 rounded-full bg-[#16A34A] px-2.5 py-1 text-[11px] font-bold text-white tabular-nums"
                          >
                            Save Rs {st.impactPkr.toLocaleString("en-US")}/mo
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 pl-8.5 text-xs leading-relaxed text-white/75">
                        {st.tip.replace(/^[-•\s]+/, "")}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {slabSavings.targetUnits > 0 && slabSavings.unitsToReduce > 0 && (
              <div className="mt-5 rounded-[20px] bg-primary/18 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <TrendingDown className="h-4 w-4 text-primary" />
                  <span>
                    Reduce {slabSavings.unitsToReduce} kWh → {slabSavings.targetUnits} kWh slab
                  </span>
                </div>
                <p className="mt-1 text-xs text-white/80 tabular-nums">
                  Estimated monthly savings:{" "}
                  <strong className="text-white">
                    Rs {slabSavings.savingsPkr.toLocaleString("en-US")}
                  </strong>
                  {slabSavings.crossesProtectedBoundary ? " (restores Protected tier!)" : ""}
                </p>
              </div>
            )}

            {/* Top 3 Money-Saving Changes */}
            <div className="mt-6">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-white/65">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                {t.calc.topChanges}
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
                    <span dir="ltr" className="font-display text-sm font-bold text-[#4ADE80] tabular-nums">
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
