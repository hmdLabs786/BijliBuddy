"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Home,
  Camera,
  Gauge,
  SlidersHorizontal,
  Sun,
  Smartphone,
  X,
  FolderOpen,
  Plus,
  Trash2,
  Download,
  RotateCcw,
  BookmarkCheck,
  LogOut,
  User,
} from "lucide-react";
import {
  auditScannedBill,
  estimateMonthlyBill,
  type AuditResult,
  type ScannedBillData,
  type UtilityCode,
} from "@/lib/tariff-engine";
import { SAMPLE_BILL_HIGH_310, SAMPLE_BILL_SHAHEEN_179 } from "@/lib/sample-bills";
import { findFeederByName, KARACHI_FEEDERS, type FeederInfo } from "@/lib/mock-feeders";
import { UTILITY_CODES, type ExplainLanguage } from "@/lib/validation";
import { getTranslations } from "@/lib/i18n";
import {
  cloneDefaultAppliances,
  computeApplianceMonthlyUnits,
  createDefaultWorkspace,
  exportWorkspaceJson,
  generateId,
  loadWorkspace,
  saveWorkspace,
  STORAGE_KEY,
  type ApplianceItem,
  type AuthUser,
  type HomeProfile,
  type LocalUserAccount,
  type SavedBillRecord,
  type WorkspaceState,
} from "@/lib/store";
import { ThemedSelect } from "./ui/ThemedSelect";
import { AuthFlow } from "./AuthFlow";
import { BijliCopilot } from "./BijliCopilot";
import { HomeView, type AppTab } from "./views/HomeView";
import { ScanView } from "./views/ScanView";
import { AsaanView } from "./views/AsaanView";
import { CalcView } from "./views/CalcView";
import { MeterView } from "./views/MeterView";
import { SolarView } from "./views/SolarView";

const NAV_ITEMS: Array<{
  id: AppTab;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "home", icon: Home },
  { id: "scan", icon: Camera },
  { id: "meter", icon: Gauge },
  { id: "calc", icon: SlidersHorizontal },
  { id: "solar", icon: Sun },
];

const LANG_OPTIONS: Array<{ id: ExplainLanguage; label: string }> = [
  { id: "en", label: "EN" },
  { id: "roman", label: "Roman" },
  { id: "ur", label: "اردو" },
];

const PILL_SPRING = { type: "spring" as const, stiffness: 420, damping: 34 };

export function AppShell() {
  const [workspace, setWorkspace] = useState<WorkspaceState>(() =>
    createDefaultWorkspace()
  );
  const [hydrated, setHydrated] = useState(false);
  const [guestMode, setGuestMode] = useState(false);

  const [activeTab, setActiveTab] = useState<AppTab>("home");
  const [mode, setMode] = useState<"pro" | "asaan">("pro");
  const [language, setLanguage] = useState<ExplainLanguage>("roman");
  const [apkModalOpen, setApkModalOpen] = useState(false);
  const [recordsOpen, setRecordsOpen] = useState(false);

  // Add Home form inside My Records modal
  const [newHomeName, setNewHomeName] = useState("");
  const [newHomeUtility, setNewHomeUtility] = useState<UtilityCode>("KE");
  const [newHomeFeeder, setNewHomeFeeder] = useState<string>(KARACHI_FEEDERS[0].name);

  useEffect(() => {
    setWorkspace(loadWorkspace());
    setHydrated(true);

    const onStorage = (ev: StorageEvent) => {
      if (ev.key === STORAGE_KEY) {
        setWorkspace(loadWorkspace());
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveWorkspace(workspace);
  }, [workspace, hydrated]);

  const activeHome: HomeProfile = useMemo(
    () =>
      workspace.profiles.find((p) => p.id === workspace.activeHomeId) ??
      workspace.profiles[0],
    [workspace.profiles, workspace.activeHomeId]
  );

  const homeBills = useMemo(
    () => workspace.savedBills.filter((b) => b.homeId === activeHome.id),
    [workspace.savedBills, activeHome.id]
  );

  const homeReadings = useMemo(
    () => workspace.meterReadings.filter((r) => r.homeId === activeHome.id),
    [workspace.meterReadings, activeHome.id]
  );

  const fallbackAudit = useMemo(() => auditScannedBill(SAMPLE_BILL_SHAHEEN_179), []);
  const activeBillRecord = homeBills[0];
  const bill: ScannedBillData = activeBillRecord?.scanned ?? SAMPLE_BILL_SHAHEEN_179;
  const audit: AuditResult = activeBillRecord?.audit ?? fallbackAudit;

  const feeder: FeederInfo = useMemo(
    () => findFeederByName(activeHome.feederName || bill.feeder_name),
    [activeHome.feederName, bill.feeder_name]
  );

  const calcMonthlyUnits = useMemo(
    () => computeApplianceMonthlyUnits(activeHome.appliances),
    [activeHome.appliances]
  );

  const calcEstimatePkr = useMemo(
    () =>
      estimateMonthlyBill(calcMonthlyUnits, { utility: activeHome.utility })
        .totalPayableWithinDueDate,
    [calcMonthlyUnits, activeHome.utility]
  );

  const t = getTranslations(language);
  const isRtl = language === "ur";

  const handleBillLoaded = (scanned: ScannedBillData, nextAudit: AuditResult) => {
    const isSample =
      scanned.feeder_name === "Shaheen" &&
      scanned.account_number_last4 === "5678" &&
      scanned.units_consumed_kwh === 179;

    const record: SavedBillRecord = {
      id: generateId("bill"),
      homeId: activeHome.id,
      savedAt: new Date().toISOString(),
      billingMonth: scanned.billing_month,
      utility: scanned.utility,
      units: scanned.units_consumed_kwh,
      printedTotalPkr: Math.round(
        scanned.printed_charges.total_payable_within_due_date
      ),
      auditedTotalPkr: Math.round(
        nextAudit.expectedEstimate.totalPayableWithinDueDate
      ),
      isSample,
      scanned,
      audit: nextAudit,
    };

    setWorkspace((prev) => ({
      ...prev,
      demoMode: isSample ? prev.demoMode : false,
      savedBills: [record, ...prev.savedBills],
      profiles: prev.profiles.map((p) =>
        p.id === activeHome.id
          ? { ...p, utility: scanned.utility, feederName: scanned.feeder_name }
          : p
      ),
    }));
  };

  const handleAuthenticate = (
    user: AuthUser,
    options?: { loadSample?: "shaheen179" | "high310"; newAccount?: LocalUserAccount }
  ) => {
    const sample =
      options?.loadSample === "high310"
        ? SAMPLE_BILL_HIGH_310
        : options?.loadSample === "shaheen179"
          ? SAMPLE_BILL_SHAHEEN_179
          : null;

    setWorkspace((prev) => {
      let nextBills = prev.savedBills;
      let nextProfiles = prev.profiles;
      if (sample) {
        const computed = auditScannedBill(sample);
        const rec: SavedBillRecord = {
          id: generateId("bill"),
          homeId: prev.activeHomeId,
          savedAt: new Date().toISOString(),
          billingMonth: sample.billing_month,
          utility: sample.utility,
          units: sample.units_consumed_kwh,
          printedTotalPkr: Math.round(
            sample.printed_charges.total_payable_within_due_date
          ),
          auditedTotalPkr: Math.round(
            computed.expectedEstimate.totalPayableWithinDueDate
          ),
          isSample: true,
          scanned: sample,
          audit: computed,
        };
        nextBills = [rec, ...prev.savedBills.filter((b) => !b.isSample)];
        nextProfiles = prev.profiles.map((p) =>
          p.id === prev.activeHomeId
            ? { ...p, utility: sample.utility, feederName: sample.feeder_name }
            : p
        );
      }

      return {
        ...prev,
        onboardingCompleted: true,
        currentUser: user,
        demoMode: Boolean(sample),
        savedBills: nextBills,
        profiles: nextProfiles,
        users: options?.newAccount
          ? [...prev.users, options.newAccount]
          : prev.users,
      };
    });
    setGuestMode(false);
  };

  const handleSignOut = () => {
    setGuestMode(false);
    setRecordsOpen(false);
    setWorkspace((prev) => ({ ...prev, currentUser: null }));
  };

  const handleUtilityChange = (utility: UtilityCode) => {
    setWorkspace((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === activeHome.id ? { ...p, utility } : p
      ),
    }));
  };

  const handleSelectFeeder = (nextFeeder: FeederInfo) => {
    setWorkspace((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === activeHome.id ? { ...p, feederName: nextFeeder.name } : p
      ),
    }));
  };

  const handleChangeAppliances = (next: ApplianceItem[]) => {
    setWorkspace((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === activeHome.id ? { ...p, appliances: next } : p
      ),
    }));
  };

  const handleAddReading = (readingKwh: number, source: "manual" | "photo") => {
    setWorkspace((prev) => ({
      ...prev,
      demoMode: false,
      meterReadings: [
        {
          id: generateId("mtr"),
          homeId: activeHome.id,
          date: new Date().toISOString(),
          readingKwh,
          source,
        },
        ...prev.meterReadings,
      ],
    }));
  };

  const handleDeleteReading = (id: string) => {
    setWorkspace((prev) => ({
      ...prev,
      meterReadings: prev.meterReadings.filter((r) => r.id !== id),
    }));
  };

  const handleDeleteBill = (id: string) => {
    setWorkspace((prev) => ({
      ...prev,
      savedBills: prev.savedBills.filter((b) => b.id !== id),
    }));
  };

  const handleAddHome = () => {
    const trimmed = newHomeName.trim();
    if (!trimmed) return;
    const id = generateId("home");
    const profile: HomeProfile = {
      id,
      name: trimmed,
      utility: newHomeUtility,
      feederName: newHomeFeeder,
      appliances: cloneDefaultAppliances(),
      createdAt: new Date().toISOString(),
    };
    setWorkspace((prev) => ({
      ...prev,
      activeHomeId: id,
      profiles: [...prev.profiles, profile],
    }));
    setNewHomeName("");
  };

  const handleDeleteHome = (id: string) => {
    setWorkspace((prev) => {
      if (prev.profiles.length <= 1) return prev;
      const nextProfiles = prev.profiles.filter((p) => p.id !== id);
      return {
        ...prev,
        profiles: nextProfiles,
        activeHomeId:
          prev.activeHomeId === id ? nextProfiles[0].id : prev.activeHomeId,
        savedBills: prev.savedBills.filter((b) => b.homeId !== id),
        meterReadings: prev.meterReadings.filter((r) => r.homeId !== id),
      };
    });
  };

  const handleStartFresh = () => {
    setWorkspace((prev) => ({
      ...prev,
      demoMode: false,
      savedBills: prev.savedBills.filter((b) => !b.isSample),
    }));
  };

  const handleSaveSampleToHistory = () => {
    setWorkspace((prev) => ({
      ...prev,
      demoMode: false,
      savedBills: prev.savedBills.map((b) =>
        b.homeId === activeHome.id ? { ...b, isSample: false } : b
      ),
    }));
  };

  const handleExportJson = () => {
    const blob = new Blob([exportWorkspaceJson(workspace)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bijli-buddy-records.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClearAll = () => {
    const fresh = createDefaultWorkspace();
    fresh.onboardingCompleted = true;
    fresh.currentUser = workspace.currentUser;
    setWorkspace(fresh);
    setRecordsOpen(false);
  };

  const handleAsaanNavigate = (tab: AppTab) => {
    setActiveTab(tab);
    setMode("pro");
  };

  // Show Onboarding / Auth flow after hydration when not authenticated or guest
  if (hydrated && (!workspace.onboardingCompleted || (!workspace.currentUser && !guestMode))) {
    return (
      <AuthFlow
        onboardingCompleted={workspace.onboardingCompleted}
        users={workspace.users}
        onCompleteOnboarding={() =>
          setWorkspace((prev) => ({ ...prev, onboardingCompleted: true }))
        }
        onAuthenticate={handleAuthenticate}
        onContinueGuest={() => {
          setWorkspace((prev) => ({ ...prev, onboardingCompleted: true }));
          setGuestMode(true);
        }}
      />
    );
  }

  const viewKey = mode === "asaan" ? "asaan" : activeTab;

  const copilotContext = {
    utility: activeHome.utility,
    feeder: feeder.name,
    billSummary: `${bill.billing_month}: ${bill.units_consumed_kwh} kWh, Rs ${Math.round(
      bill.printed_charges.total_payable_within_due_date
    )}, ${audit.isProtectedEligible ? "Protected" : "Unprotected"}`,
    applianceSummary: `${calcMonthlyUnits} kWh/mo (~Rs ${calcEstimatePkr}) from ${activeHome.appliances.filter((a) => a.enabled).length} active appliances`,
    meterPace:
      homeReadings.length > 0
        ? `Latest reading ${homeReadings[0].readingKwh} kWh`
        : "No meter readings saved yet",
  };

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className="min-h-screen bg-background text-on-background"
    >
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
            <img
              src="/bijli-buddy-icon.png"
              alt="Bijli Buddy"
              className="h-9 w-9 rounded-xl object-contain"
            />
            <span className="font-display text-lg font-bold tracking-tight text-on-surface">
              {t.brand}
            </span>
          </button>

          {/* Center: 5 Subtle Nav Tabs with Sliding Framer Motion Pill (Desktop) */}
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
                  className={`relative min-h-10 rounded-full px-4 text-sm font-semibold transition-colors ${
                    isActive
                      ? "text-on-lcd"
                      : "text-on-surface-muted hover:text-on-surface"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="desktop-nav-pill"
                      transition={PILL_SPRING}
                      className="absolute inset-0 rounded-full bg-lcd"
                    />
                  )}
                  <span className="relative z-10">{t.nav[item.id]}</span>
                </button>
              );
            })}
          </nav>

          {/* Right: Home Switcher + ThemedSelect Utility + Asaan/Pro + Lang + User */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRecordsOpen(true)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-surface px-3.5 text-xs font-bold text-on-surface shadow-card transition-colors hover:bg-primary-container"
              title="Switch Home & My Records"
            >
              <FolderOpen className="h-3.5 w-3.5 text-primary" />
              <span className="max-w-20 truncate">{activeHome.name}</span>
            </button>

            <ThemedSelect<UtilityCode>
              value={activeHome.utility}
              onChange={handleUtilityChange}
              ariaLabel="Select utility company"
              align="right"
              className="hidden w-20 sm:block"
              options={UTILITY_CODES.map((code) => ({ value: code, label: code }))}
            />

            <button
              type="button"
              onClick={() => setMode((m) => (m === "pro" ? "asaan" : "pro"))}
              className={`min-h-10 rounded-full px-3.5 text-xs font-bold shadow-card transition-colors ${
                mode === "asaan"
                  ? "bg-primary text-on-primary"
                  : "bg-surface text-on-surface hover:bg-primary-container"
              }`}
            >
              {mode === "asaan" ? t.header.asaan : t.header.pro}
            </button>

            <div
              dir="ltr"
              className="hidden items-center rounded-full bg-surface p-0.5 shadow-card md:flex"
            >
              {LANG_OPTIONS.map((opt) => {
                const active = language === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLanguage(opt.id)}
                    className={`relative min-h-9 rounded-full px-2.5 text-xs font-semibold transition-colors ${
                      active
                        ? "text-on-lcd"
                        : "text-on-surface-muted hover:text-on-surface"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="lang-pill"
                        transition={PILL_SPRING}
                        className="absolute inset-0 rounded-full bg-lcd"
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setApkModalOpen(true)}
              className="hidden min-h-10 items-center gap-1.5 rounded-full border border-outline-strong bg-surface px-3.5 text-xs font-semibold text-on-surface transition-colors hover:bg-surface-elevated xl:inline-flex"
            >
              <Smartphone className="h-3.5 w-3.5" />
              {t.header.getApk}
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              title={
                workspace.currentUser
                  ? `Signed in as ${workspace.currentUser.name} — Click to sign out`
                  : "Sign in / Switch Account"
              }
              className="hidden h-10 w-10 items-center justify-center rounded-full bg-lcd text-on-lcd shadow-card transition-opacity hover:opacity-90 sm:inline-flex"
              aria-label="User account / Sign out"
            >
              {workspace.currentUser ? (
                <span className="text-xs font-bold">
                  {workspace.currentUser.name.charAt(0).toUpperCase()}
                </span>
              ) : (
                <User className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-[1280px] px-5 pb-32 pt-3 sm:px-6 lg:pb-16 lg:pt-5">
        {workspace.demoMode && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-warning-container px-5 py-3 text-xs font-semibold text-on-warning-container">
            <span>
              Sample Data Active — viewing preloaded demo bill for {activeHome.name}.
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleSaveSampleToHistory}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-surface px-3 text-xs font-bold text-on-surface shadow-card"
              >
                <BookmarkCheck className="h-3.5 w-3.5 text-safe" />
                Save to My History
              </button>
              <button
                type="button"
                onClick={handleStartFresh}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-lcd px-3 text-xs font-bold text-on-lcd"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Start Fresh
              </button>
            </div>
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={`${viewKey}-${language}-${activeHome.id}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
          >
            {mode === "asaan" ? (
              <AsaanView
                bill={bill}
                audit={audit}
                feeder={feeder}
                language={language}
                t={t}
                onNavigateAndPro={handleAsaanNavigate}
              />
            ) : activeTab === "home" ? (
              <HomeView
                bill={bill}
                audit={audit}
                feeder={feeder}
                language={language}
                t={t}
                savedBills={homeBills}
                meterReadings={homeReadings}
                onOpenRecords={() => setRecordsOpen(true)}
                onNavigate={setActiveTab}
              />
            ) : activeTab === "scan" ? (
              <ScanView
                bill={bill}
                audit={audit}
                language={language}
                t={t}
                onBillLoaded={handleBillLoaded}
              />
            ) : activeTab === "calc" ? (
              <CalcView
                utility={activeHome.utility}
                t={t}
                appliances={activeHome.appliances}
                onChangeAppliances={handleChangeAppliances}
                onSyncToSolar={() =>
                  setWorkspace((prev) => ({ ...prev, solarSource: "calc" }))
                }
              />
            ) : activeTab === "meter" ? (
              <MeterView
                bill={bill}
                t={t}
                meterReadings={homeReadings}
                onAddReading={handleAddReading}
                onDeleteReading={handleDeleteReading}
              />
            ) : (
              <SolarView
                bill={bill}
                feeder={feeder}
                t={t}
                calcEstimatePkr={calcEstimatePkr}
                solarSource={workspace.solarSource}
                onChangeSolarSource={(src) =>
                  setWorkspace((prev) => ({ ...prev, solarSource: src }))
                }
                onSelectFeeder={handleSelectFeeder}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Floating Bijli AI Copilot */}
      <BijliCopilot language={language} context={copilotContext} />

      {/* Mobile Floating Charcoal Pill Bottom Dock */}
      <nav
        dir="ltr"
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
              aria-label={t.nav[item.id]}
              className={`relative flex h-12 w-12 items-center justify-center rounded-full transition-colors ${
                isActive ? "text-lcd" : "text-white/70 hover:text-white"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="mobile-nav-pill"
                  transition={PILL_SPRING}
                  className="absolute inset-0 rounded-full bg-surface"
                />
              )}
              <Icon className="relative z-10 h-5 w-5" />
            </button>
          );
        })}
      </nav>

      {/* My Records & Home Profiles Modal */}
      {recordsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-lcd/50 p-4 backdrop-blur-sm">
          <div className="card-surface max-h-[85vh] w-full max-w-xl overflow-y-auto p-7 space-y-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <FolderOpen className="h-5 w-5 text-primary" />
                <h2 className="font-display text-xl font-bold text-on-surface">
                  My Homes & Saved Records
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setRecordsOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-elevated text-on-surface"
                aria-label="Close records modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {workspace.currentUser && (
              <div className="flex items-center justify-between rounded-[18px] bg-primary-container px-4 py-3 text-xs">
                <div>
                  <p className="font-bold text-on-primary-container">
                    {workspace.currentUser.name}
                  </p>
                  <p className="text-on-primary-container/75">
                    {workspace.currentUser.roleLabel} · {workspace.currentUser.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-surface px-3 font-bold text-on-surface shadow-card"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </div>
            )}

            {/* Home Profiles List */}
            <div className="space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wide text-on-surface-muted">
                Home Profiles ({workspace.profiles.length})
              </p>
              {workspace.profiles.map((p) => {
                const isActive = p.id === workspace.activeHomeId;
                return (
                  <div
                    key={p.id}
                    className={`flex items-center justify-between rounded-[18px] p-3.5 ${
                      isActive ? "bg-lcd text-on-lcd" : "bg-surface-elevated text-on-surface"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setWorkspace((prev) => ({ ...prev, activeHomeId: p.id }))
                      }
                      className="flex-1 text-start"
                    >
                      <p className="font-display text-sm font-bold">{p.name}</p>
                      <p className={`text-xs ${isActive ? "text-white/70" : "text-on-surface-muted"}`}>
                        {p.utility} · {p.feederName}
                      </p>
                    </button>
                    {workspace.profiles.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteHome(p.id)}
                        className="ml-2 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-danger/20"
                        aria-label={`Delete ${p.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                );
              })}

              {/* + Add Home inline form with ThemedSelect */}
              <div className="grid gap-2 pt-2 sm:grid-cols-3">
                <input
                  type="text"
                  placeholder="Home name (e.g. Ammi's)"
                  value={newHomeName}
                  onChange={(e) => setNewHomeName(e.target.value)}
                  className="min-h-11 rounded-[14px] bg-surface-elevated px-3 text-sm text-on-surface outline-none"
                />
                <ThemedSelect<UtilityCode>
                  value={newHomeUtility}
                  onChange={setNewHomeUtility}
                  ariaLabel="New home utility"
                  buttonClassName="min-h-11 rounded-[14px] bg-surface-elevated shadow-none"
                  options={UTILITY_CODES.map((c) => ({ value: c, label: c }))}
                />
                <div className="flex gap-2">
                  <ThemedSelect
                    value={newHomeFeeder}
                    onChange={setNewHomeFeeder}
                    ariaLabel="New home feeder"
                    align="right"
                    className="flex-1"
                    buttonClassName="min-h-11 rounded-[14px] bg-surface-elevated shadow-none"
                    options={KARACHI_FEEDERS.map((f) => ({ value: f.name, label: f.name }))}
                  />
                  <button
                    type="button"
                    onClick={handleAddHome}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary"
                    aria-label="Add home"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Saved Bills History */}
            <div className="space-y-2 border-t border-outline-subtle pt-4">
              <p className="text-xs font-bold uppercase tracking-wide text-on-surface-muted">
                Saved Bills for {activeHome.name} ({homeBills.length})
              </p>
              {homeBills.length === 0 ? (
                <p className="text-xs text-on-surface-muted">No saved bills yet.</p>
              ) : (
                <ul className="space-y-2">
                  {homeBills.map((b) => (
                    <li
                      key={b.id}
                      className="flex items-center justify-between rounded-[16px] bg-surface-elevated px-4 py-2.5 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-on-surface">
                          {b.billingMonth} · {b.units} kWh
                        </p>
                        <p className="text-xs text-on-surface-muted tabular-nums">
                          Printed Rs {b.printedTotalPkr.toLocaleString("en-US")} · Audit Rs{" "}
                          {b.auditedTotalPkr.toLocaleString("en-US")}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteBill(b.id)}
                        className="flex h-8 w-8 items-center justify-center rounded-full text-on-surface-muted hover:bg-danger-container hover:text-danger"
                        aria-label="Delete saved bill"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Export / Reset */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-outline-subtle pt-4">
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface-elevated px-4 text-xs font-bold text-on-surface hover:bg-safe-container"
              >
                <Download className="h-4 w-4 text-safe" />
                Export JSON
              </button>
              <button
                type="button"
                onClick={handleClearAll}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-danger-container px-4 text-xs font-bold text-on-danger-container"
              >
                <RotateCcw className="h-4 w-4" />
                Reset Workspace
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Get APK Modal */}
      {apkModalOpen && (
        <div
          id="download-apk"
          className="fixed inset-0 z-50 flex items-center justify-center bg-lcd/50 p-4 backdrop-blur-sm"
        >
          <div className="card-surface w-full max-w-md p-7">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <img
                  src="/bijli-buddy-icon.png"
                  alt="Bijli Buddy"
                  className="h-10 w-10 rounded-xl object-contain"
                />
                <h2 className="font-display text-xl font-bold text-on-surface">
                  {t.apkModal.title}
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
              {t.apkModal.body}
            </p>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setApkModalOpen(false)}
                className="inline-flex min-h-12 items-center rounded-full bg-lcd px-6 text-sm font-semibold text-on-lcd"
              >
                {t.apkModal.cta}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
