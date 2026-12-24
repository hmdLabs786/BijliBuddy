"use client";

import { useState } from "react";
import {
  Camera,
  Gauge,
  SunMedium,
  SlidersHorizontal,
  Volume2,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";
import type { AuditResult, ScannedBillData } from "@/lib/tariff-engine";
import { speakText } from "@/lib/api-client";
import type { ExplainLanguage } from "@/lib/validation";
import type { AppTab } from "./HomeView";

interface AsaanViewProps {
  bill: ScannedBillData;
  audit: AuditResult;
  language: ExplainLanguage;
  onNavigateAndPro: (tab: AppTab) => void;
}

export function AsaanView({ bill, audit, language, onNavigateAndPro }: AsaanViewProps) {
  const [playing, setPlaying] = useState(false);

  const totalPkr = Math.round(bill.printed_charges.total_payable_within_due_date);
  const isSafe = audit.isProtectedEligible;

  const headline = isSafe
    ? `Aap ka bill safe hai — Rs ${totalPkr.toLocaleString("en-US")}`
    : `Bill check zaroori hai — Rs ${totalPkr.toLocaleString("en-US")}`;

  const subline = isSafe
    ? `${bill.units_consumed_kwh} units chale hain. 200 ke andar rahein.`
    : audit.protectedBrokenByUnits
      ? `Pichle mahine ${audit.protectedBrokenByUnits} units hone ki wajah se chhoot toot gayi thi.`
      : `${bill.units_consumed_kwh} units chale hain. Bijli bachayein.`;

  const playVoice = () => {
    const msg =
      language === "ur"
        ? `${isSafe ? "آپ کا بل محفوظ ہے" : "بل چیک کرنا ضروری ہے"}۔ کل بل ${totalPkr} روپے ہے اور ${bill.units_consumed_kwh} یونٹس استعمال ہوئے ہیں۔`
        : `${headline}. ${subline}`;
    speakText(msg, language);
    setPlaying(true);
    setTimeout(() => setPlaying(false), 3500);
  };

  const tiles: Array<{
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    bg: string;
    tab: AppTab;
  }> = [
    {
      title: "Bill ki Photo",
      subtitle: "Camera se scan karein",
      icon: <Camera className="h-8 w-8 text-primary" />,
      bg: "bg-primary-container",
      tab: "scan",
    },
    {
      title: "Meter Dekhein",
      subtitle: "Aaj ki reading dalein",
      icon: <Gauge className="h-8 w-8 text-scanner-deep" />,
      bg: "bg-scanner",
      tab: "meter",
    },
    {
      title: "Light Kab Jayegi?",
      subtitle: "Feeder aur solar time",
      icon: <SunMedium className="h-8 w-8 text-warning" />,
      bg: "bg-warning-container",
      tab: "solar",
    },
    {
      title: "Appliances",
      subtitle: "AC / Pankhay ka hisaab",
      icon: <SlidersHorizontal className="h-8 w-8 text-safe" />,
      bg: "bg-safe-container",
      tab: "calc",
    },
  ];

  return (
    <div className="mx-auto max-w-2xl space-y-6 py-2">
      {/* Big Calm Status Card */}
      <section
        className={`rounded-[28px] p-8 text-center shadow-card ${
          isSafe ? "bg-safe-container" : "bg-warning-container"
        }`}
      >
        <span
          className={`mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full ${
            isSafe ? "bg-safe text-white" : "bg-warning text-on-warning"
          }`}
        >
          {isSafe ? (
            <ShieldCheck className="h-9 w-9" />
          ) : (
            <AlertTriangle className="h-9 w-9" />
          )}
        </span>

        <h1 className="mt-5 font-display text-[32px] font-bold leading-10 tracking-[-0.6px] text-on-surface sm:text-[38px] tabular-nums">
          {headline}
        </h1>
        <p className="mt-3 text-lg font-medium text-on-surface-muted">{subline}</p>

        <button
          type="button"
          onClick={playVoice}
          className="mt-7 inline-flex min-h-16 w-full items-center justify-center gap-3 rounded-full bg-primary px-8 font-display text-lg font-bold text-on-primary shadow-card transition-transform active:scale-[0.99]"
        >
          <Volume2 className="h-6 w-6" />
          {playing ? "Bol raha hai…" : "Sunain (Play Voice)"}
        </button>
      </section>

      {/* 4 Oversized Rounded Icon Tiles */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {tiles.map((t) => (
          <button
            key={t.title}
            type="button"
            onClick={() => onNavigateAndPro(t.tab)}
            className="card-surface flex min-h-36 flex-col items-start justify-between p-6 text-left transition-transform hover:-translate-y-0.5"
          >
            <span className={`flex h-14 w-14 items-center justify-center rounded-2xl ${t.bg}`}>
              {t.icon}
            </span>
            <div className="mt-4">
              <p className="font-display text-xl font-bold text-on-surface">{t.title}</p>
              <p className="text-sm text-on-surface-muted">{t.subtitle}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
