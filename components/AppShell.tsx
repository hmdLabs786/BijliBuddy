"use client";

import { useMemo, useState } from "react";
import {
  Home,
  Camera,
  Gauge,
  SlidersHorizontal,
  Sun,
  Zap,
  Smartphone,
  X,
} from "lucide-react";
import {
  auditScannedBill,
  type AuditResult,
  type ScannedBillData,
  type UtilityCode,
} from "@/lib/tariff-engine";
import { SAMPLE_BILL_SHAHEEN_179 } from "@/lib/sample-bills";
import { findFeederByName, type FeederInfo } from "@/lib/mock-feeders";
import { UTILITY_CODES, type ExplainLanguage } from "@/lib/validation";
import { HomeView, type AppTab } from "./views/HomeView";
import { ScanView } from "./views/ScanView";
import { AsaanView } from "./views/AsaanView";
import { CalcView } from "./views/CalcView";
import { MeterView } from "./views/MeterView";
import { SolarView } from "./views/SolarView";

const NAV_ITEMS: Array<{
  id: AppTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "home", label: "Home", icon: Home },
  { id: "scan", label: "Scan", icon: Camera },
  { id: "meter", label: "Meter", icon: Gauge },
  { id: "calc", label: "Calc", icon: SlidersHorizontal },
  { id: "solar", label: "Solar", icon: Sun },
];

const LANG_OPTIONS: Array<{ id: ExplainLanguage; label: string }> = [
  { id: "en", label: "EN" },
  { id: "roman", label: "Roman" },
  { id: "ur", label: "اردو" },
];

export function AppShell() {
  const initialAudit = useMemo(() => auditScannedBill(SAMPLE_BILL_SHAHEEN_179), []);

  const [activeTab, setActiveTab] = useState<AppTab>("home");
  const [utility, setUtility] = useState<UtilityCode>("KE");
  const [mode, setMode] = useState<"pro" | "asaan">("pro");
  const [language, setLanguage] = useState<ExplainLanguage>("roman");
  const [bill, setBill] = useState<ScannedBillData>(SAMPLE_BILL_SHAHEEN_179);
  const [audit, setAudit] = useState<AuditResult>(initialAudit);
  const [feeder, setFeeder] = useState<FeederInfo>(() =>
    findFeederByName(SAMPLE_BILL_SHAHEEN_179.feeder_name)
  );
  const [apkModalOpen, setApkModalOpen] = useState(false);

  const handleBillLoaded = (scanned: ScannedBillData, nextAudit: AuditResult) => {
    setBill(scanned);
    setAudit(nextAudit);
    setUtility(scanned.utility);
    setFeeder(findFeederByName(scanned.feeder_name));
  };

  const handleAsaanNavigate = (tab: AppTab) => {
    setActiveTab(tab);
    setMode("pro");
  };

  return (
    <div className="min-h-screen bg-background text-on-background">
      {/* Single-Row Spacious Desktop / Mobile Header */}
      <header className="sticky top-0 z-40 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3 px-5 py-3.5 sm:px-6">
          {/* Left: Brand Logo */}
          <button
            type="button"
            onClick={() => {
              setMode("pro");
              setActiveTab("home");
            }}
            className="flex shrink-0 items-center gap-2.5 text-left"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-lcd text-on-lcd shadow-card">
              <Zap className="h-5 w-5 text-primary" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-on-surface">
              Bijli Buddy
            </span>
          </button>

          {/* Center: 5 Subtle Nav Tabs (Desktop) */}
          <nav
            className="hidden items-center gap-1 rounded-full bg-surface p-1 shadow-card lg:flex"
            aria-label="Primary navigation"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = mode === "pro" && activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMode("pro");
                    setActiveTab(item.id);
                  }}
                  className={`min-h-10 rounded-full px-4 text-sm font-semibold transition-colors ${
                    isActive
                      ? "bg-lcd text-on-lcd"
                      : "text-on-surface-muted hover:text-on-surface"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right: Utility Chip + Asaan/Pro + Language + Get APK */}
          <div className="flex items-center gap-2">
            <select
              value={utility}
              onChange={(e) => setUtility(e.target.value as UtilityCode)}
              aria-label="Select utility company"
              className="hidden min-h-10 rounded-full bg-surface px-3.5 text-xs font-bold text-on-surface shadow-card outline-none sm:inline-block"
            >
              {UTILITY_CODES.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setMode((m) => (m === "pro" ? "asaan" : "pro"))}
              className={`min-h-10 rounded-full px-3.5 text-xs font-bold transition-colors shadow-card ${
                mode === "asaan"
                  ? "bg-primary text-on-primary"
                  : "bg-surface text-on-surface hover:bg-primary-container"
              }`}
            >
              {mode === "asaan" ? "Asaan" : "Pro"}
            </button>

            <div className="hidden items-center rounded-full bg-surface p-0.5 shadow-card md:flex">
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLanguage(opt.id)}
                  className={`min-h-9 rounded-full px-2.5 text-xs font-semibold transition-colors ${
                    language === opt.id
                      ? "bg-lcd text-on-lcd"
                      : "text-on-surface-muted hover:text-on-surface"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setApkModalOpen(true)}
              className="hidden min-h-10 items-center gap-1.5 rounded-full border border-outline-strong bg-surface px-4 text-xs font-semibold text-on-surface transition-colors hover:bg-surface-elevated sm:inline-flex"
            >
              <Smartphone className="h-3.5 w-3.5" />
              Get APK
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-[1280px] px-5 pb-32 pt-4 sm:px-6 lg:pb-16 lg:pt-6">
        {mode === "asaan" ? (
          <AsaanView
            bill={bill}
            audit={audit}
            language={language}
            onNavigateAndPro={handleAsaanNavigate}
          />
        ) : activeTab === "home" ? (
          <HomeView
            bill={bill}
            audit={audit}
            feeder={feeder}
            language={language}
            onNavigate={setActiveTab}
          />
        ) : activeTab === "scan" ? (
          <ScanView
            bill={bill}
            audit={audit}
            language={language}
            onBillLoaded={handleBillLoaded}
          />
        ) : activeTab === "calc" ? (
          <CalcView utility={utility} />
        ) : activeTab === "meter" ? (
          <MeterView bill={bill} />
        ) : (
          <SolarView bill={bill} feeder={feeder} onSelectFeeder={setFeeder} />
        )}
      </main>

      {/* Mobile Floating Charcoal Pill Bottom Dock */}
      <nav
        className="fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-lcd px-2.5 py-2 shadow-dock lg:hidden"
        aria-label="Mobile bottom navigation"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = mode === "pro" && activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setMode("pro");
                setActiveTab(item.id);
              }}
              aria-label={item.label}
              className={`flex h-12 w-12 items-center justify-center rounded-full transition-all ${
                isActive
                  ? "bg-surface text-lcd"
                  : "text-white/70 hover:text-white"
              }`}
            >
              <Icon className="h-5 w-5" />
            </button>
          );
        })}
      </nav>

      {/* Get APK Modal (Phase 5 will attach real signed Android .apk link) */}
      {apkModalOpen && (
        <div
          id="download-apk"
          className="fixed inset-0 z-50 flex items-center justify-center bg-lcd/50 p-4 backdrop-blur-sm"
        >
          <div className="card-surface w-full max-w-md p-7">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-container text-primary">
                  <Smartphone className="h-5 w-5" />
                </span>
                <h2 className="font-display text-xl font-bold text-on-surface">
                  Bijli Buddy Android APK
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setApkModalOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-elevated text-on-surface"
                aria-label="Close APK modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-on-surface-muted">
              The Capacitor Android APK build is scheduled for Phase 5 packaging. Until then, you can use all 6 interactive screens directly in your mobile browser or install it to your home screen.
            </p>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setApkModalOpen(false)}
                className="inline-flex min-h-12 items-center rounded-full bg-lcd px-6 text-sm font-semibold text-on-lcd"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
