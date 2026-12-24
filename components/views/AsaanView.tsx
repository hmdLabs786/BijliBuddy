"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Camera,
  Gauge,
  Split,
  SlidersHorizontal,
  SunMedium,
  Phone,
  Volume2,
  ShieldCheck,
  AlertTriangle,
  Bell,
  BellOff,
  Lightbulb,
} from "lucide-react";
import type { AuditResult, ScannedBillData } from "@/lib/tariff-engine";
import {
  buildHourlyTimeline,
  getFeederStatusAt,
  getNextEventCountdown,
  type FeederInfo,
} from "@/lib/mock-feeders";
import { speakText } from "@/lib/api-client";
import type { ExplainLanguage } from "@/lib/validation";
import type { Translations } from "@/lib/i18n";
import type { AppTab } from "./HomeView";

interface AsaanViewProps {
  bill: ScannedBillData;
  audit: AuditResult;
  feeder: FeederInfo;
  language: ExplainLanguage;
  t: Translations;
  onNavigateAndPro: (tab: AppTab) => void;
}

export function AsaanView({
  bill,
  audit,
  feeder,
  language,
  t,
  onNavigateAndPro,
}: AsaanViewProps) {
  const [playing, setPlaying] = useState(false);
  const [prepReminder, setPrepReminder] = useState(true);
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const totalPkr = Math.round(bill.printed_charges.total_payable_within_due_date);
  const lateFee = Math.round(audit.latePaymentCheck.surcharge5);
  const isSafe = audit.isProtectedEligible;
  const protectedPct = Math.min(100, Math.round((bill.units_consumed_kwh / 200) * 100));

  const gridStatus = getFeederStatusAt(feeder, now);
  const nextEvent = getNextEventCountdown(feeder, now);
  const timeline = useMemo(() => buildHourlyTimeline(feeder), [feeder]);

  const reasonText = isSafe
    ? t.home.headroomText(Math.max(0, 200 - bill.units_consumed_kwh))
    : audit.protectedBrokenByUnits
      ? t.home.spikeText(audit.protectedBrokenByUnits)
      : t.home.exceededText;

  const smartTipText = useMemo(() => {
    if (audit.activeFilerSavingsPkr > 0) {
      const save = Math.round(audit.activeFilerSavingsPkr).toLocaleString("en-US");
      return language === "ur"
        ? `ایکٹیو فائلر بننے سے تقریباً Rs ${save} کی بچت ہو سکتی ہے، اور مقررہ تاریخ سے پہلے ادائیگی پر Rs ${lateFee} لیٹ فیس سے بچیں۔`
        : language === "en"
          ? `Becoming an Active Filer can save ~Rs ${save} on 7.5% tax. Also pay before ${bill.due_date} to save Rs ${lateFee} in late fees.`
          : `Active Filer ban kar taqreeban Rs ${save} bach sakte hain. Aur ${bill.due_date} se pehle jama karwa kar Rs ${lateFee} late fee se bachein.`;
    }
    if (!isSafe && bill.units_consumed_kwh <= 200) {
      return language === "ur"
        ? `اگر اگلے 6 ماہ تک 200 یونٹس سے کم استعمال رہے تو کم نرخ واپس مل جائے گا۔ مقررہ تاریخ سے پہلے ادائیگی کر کے Rs ${lateFee} بچائیں۔`
        : language === "en"
          ? `Stay at or below 200 kWh for the next 6 months to restore your Protected rate. Pay before ${bill.due_date} to avoid Rs ${lateFee} late fee.`
          : `Agle 6 mahine 200 units ke andar rahein to Protected rate wapis mil jayega. ${bill.due_date} se pehle pay kar ke Rs ${lateFee} late fee bachayein.`;
    }
    return language === "ur"
      ? `آخری تاریخ ${bill.due_date} سے پہلے بل ادا کر کے Rs ${lateFee} لیٹ فیس سے بچیں۔`
      : language === "en"
        ? `Pay before ${bill.due_date} to save Rs ${lateFee} in late payment charges.`
        : `Last date ${bill.due_date} se pehle bill jama karwa kar Rs ${lateFee} late fee bachayein.`;
  }, [audit.activeFilerSavingsPkr, bill.due_date, bill.units_consumed_kwh, isSafe, language, lateFee]);

  const playVoice = (text: string) => {
    speakText(text, language);
    setPlaying(true);
    setTimeout(() => setPlaying(false), 3800);
  };

  const fullSummarySpeech =
    language === "ur"
      ? `${isSafe ? "آپ کا بل محفوظ ہے" : "اس بل کا جائزہ ضروری ہے"}۔ کل رقم ${totalPkr} روپے ہے اور ${bill.units_consumed_kwh} یونٹس استعمال ہوئے ہیں۔ ${gridStatus === "OUT" ? "اس وقت لوڈشیڈنگ جاری ہے۔" : "اس وقت بجلی موجود ہے۔"} ${smartTipText}`
      : `${isSafe ? t.asaan.billStatusSafe : t.asaan.billStatusCheck}. Total bill Rs ${totalPkr} for ${bill.units_consumed_kwh} units. ${reasonText} ${smartTipText}`;

  const actions: Array<{
    title: string;
    hint: string;
    icon: React.ReactNode;
    bg: string;
    onClick?: () => void;
    href?: string;
  }> = [
    {
      title: t.asaan.actScan,
      hint: t.asaan.actScanHint,
      icon: <Camera className="h-6 w-6 text-primary" />,
      bg: "bg-primary-container",
      onClick: () => onNavigateAndPro("scan"),
    },
    {
      title: t.asaan.actMeter,
      hint: t.asaan.actMeterHint,
      icon: <Gauge className="h-6 w-6 text-scanner-deep" />,
      bg: "bg-scanner",
      onClick: () => onNavigateAndPro("meter"),
    },
    {
      title: t.asaan.actSplit,
      hint: t.asaan.actSplitHint,
      icon: <Split className="h-6 w-6 text-safe" />,
      bg: "bg-safe-container",
      onClick: () => onNavigateAndPro("meter"),
    },
    {
      title: t.asaan.actCalc,
      hint: t.asaan.actCalcHint,
      icon: <SlidersHorizontal className="h-6 w-6 text-on-surface" />,
      bg: "bg-surface-elevated",
      onClick: () => onNavigateAndPro("calc"),
    },
    {
      title: t.asaan.actSolar,
      hint: t.asaan.actSolarHint,
      icon: <SunMedium className="h-6 w-6 text-warning" />,
      bg: "bg-warning-container",
      onClick: () => onNavigateAndPro("solar"),
    },
    {
      title: t.asaan.actCall,
      hint: t.asaan.actCallHint,
      icon: <Phone className="h-6 w-6 text-danger" />,
      bg: "bg-danger-container",
      href: "tel:118",
    },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* 1. Clear Bill & Power Hero Strip */}
      <section className="rounded-[28px] bg-lcd p-7 text-on-lcd shadow-dock">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold ${
                isSafe
                  ? "bg-safe-container text-on-safe-container"
                  : "bg-warning-container text-on-warning-container"
              }`}
            >
              {isSafe ? (
                <ShieldCheck className="h-4 w-4 text-safe" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-warning" />
              )}
              {isSafe ? t.asaan.billStatusSafe : t.asaan.billStatusCheck}
            </span>

            <p
              dir="ltr"
              className="mt-4 inline-block font-display text-[44px] font-bold leading-none tracking-[-1.2px] text-white sm:text-[52px] tabular-nums"
            >
              Rs {totalPkr.toLocaleString("en-US")}
            </p>
            <p className="mt-2 text-sm text-white/75">
              {t.home.duePrefix}: <strong dir="ltr" className="text-white tabular-nums">{bill.due_date}</strong> · {t.asaan.avoidLateShort}
            </p>
          </div>

          <div className="rounded-[20px] bg-white/10 p-4 text-start">
            <div className="flex items-center gap-2 text-xs font-semibold text-white/75">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  gridStatus === "OUT"
                    ? "bg-danger"
                    : gridStatus === "PEAK"
                      ? "bg-warning"
                      : "bg-[#4ADE80]"
                }`}
              />
              {gridStatus === "OUT"
                ? t.status.powerOut
                : gridStatus === "PEAK"
                  ? t.status.peakOn
                  : t.status.powerOn}
            </div>
            <p
              dir="ltr"
              className="mt-1 font-display text-3xl font-bold text-white tabular-nums"
            >
              {nextEvent.countdown}
            </p>
            <p className="text-xs text-white/60">{feeder.name}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => playVoice(fullSummarySpeech)}
          className="mt-6 inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-full bg-primary px-6 font-display text-base font-bold text-on-primary transition-transform active:scale-[0.99]"
        >
          <Volume2 className="h-5 w-5" />
          {playing ? t.asaan.speaking : t.asaan.sunoSummary}
        </button>
      </section>

      {/* 2. Visual Protected Shield Meter */}
      <section className="card-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                isSafe ? "bg-safe-container" : "bg-danger-container"
              }`}
            >
              {isSafe ? (
                <ShieldCheck className="h-6 w-6 text-safe" />
              ) : (
                <AlertTriangle className="h-6 w-6 text-danger" />
              )}
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-on-surface">
                {t.asaan.shieldTitle}
              </h2>
              <p className="text-xs text-on-surface-muted">{t.asaan.shieldSub}</p>
            </div>
          </div>

          <span
            dir="ltr"
            className="font-display text-xl font-bold text-on-surface tabular-nums"
          >
            {bill.units_consumed_kwh} / 200 kWh
          </span>
        </div>

        <div className="mt-5 grid grid-cols-10 gap-1.5" dir="ltr">
          {Array.from({ length: 10 }).map((_, idx) => {
            const filled = idx < Math.ceil(protectedPct / 10);
            return (
              <div
                key={idx}
                className={`h-3 rounded-full ${
                  filled ? (isSafe ? "bg-safe" : "bg-danger") : "bg-outline-subtle"
                }`}
              />
            );
          })}
        </div>
        <p className="mt-3 text-sm font-medium text-on-surface-muted">{reasonText}</p>
      </section>

      {/* 3. Today's Outage Timeline Card */}
      <section className="card-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-on-surface">
              {t.asaan.timelineTitle} · {feeder.name}
            </h2>
            <p className="text-xs text-on-surface-muted">
              {feeder.isExempt
                ? t.asaan.exemptNote
                : feeder.outageWindows.map((w) => w.label).join("  ·  ")}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPrepReminder((p) => !p)}
            className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-xs font-bold transition-colors ${
              prepReminder
                ? "bg-primary-container text-on-primary-container"
                : "bg-surface-elevated text-on-surface-muted"
            }`}
          >
            {prepReminder ? <Bell className="h-4 w-4 text-primary" /> : <BellOff className="h-4 w-4" />}
            {t.status.prepReminder}
          </button>
        </div>

        <div className="mt-5 grid grid-cols-12 gap-1 sm:grid-cols-24" dir="ltr">
          {timeline.map((pt) => (
            <div key={pt.hourNum} className="flex flex-col items-center gap-1" title={`${pt.hour} · ${pt.label}`}>
              <div
                className={`h-7 w-full rounded-md ${
                  pt.status === "OUT"
                    ? "bg-danger"
                    : pt.status === "PEAK"
                      ? "bg-warning"
                      : "bg-safe/80"
                }`}
              />
              {pt.hourNum % 4 === 0 && (
                <span className="text-[10px] font-medium text-on-surface-muted tabular-nums">
                  {pt.hour}
                </span>
              )}
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap gap-4 text-xs font-semibold text-on-surface-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-safe" /> {t.solar.legendOn}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-warning" /> {t.solar.legendPeak}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-danger" /> {t.solar.legendOut}
          </span>
        </div>
      </section>

      {/* 4. Practical Quick-Action Grid (6 adult-friendly cards) */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-on-surface">
          {t.asaan.actionsTitle}
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {actions.map((item) => {
            const inner = (
              <>
                <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${item.bg}`}>
                  {item.icon}
                </span>
                <div className="mt-4">
                  <p className="font-display text-base font-bold text-on-surface">{item.title}</p>
                  <p className="text-xs text-on-surface-muted">{item.hint}</p>
                </div>
              </>
            );
            return item.href ? (
              <a
                key={item.title}
                href={item.href}
                className="card-surface flex min-h-32 flex-col items-start justify-between p-5 text-start transition-transform hover:-translate-y-0.5"
              >
                {inner}
              </a>
            ) : (
              <button
                key={item.title}
                type="button"
                onClick={item.onClick}
                className="card-surface flex min-h-32 flex-col items-start justify-between p-5 text-start transition-transform hover:-translate-y-0.5"
              >
                {inner}
              </button>
            );
          })}
        </div>
      </section>

      {/* 5. Smart Next-Step Tip Card */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] bg-primary-container p-6 text-on-primary-container">
        <div className="flex items-start gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-surface">
            <Lightbulb className="h-5 w-5 text-primary" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-on-primary-container/80">
              {t.asaan.tipLabel}
            </p>
            <p className="mt-1 text-sm font-medium leading-relaxed text-on-primary-container">
              {smartTipText}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => playVoice(smartTipText)}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface px-4 text-xs font-bold text-on-surface shadow-card"
        >
          <Volume2 className="h-4 w-4 text-primary" />
          {t.asaan.tipPlay}
        </button>
      </section>
    </div>
  );
}
