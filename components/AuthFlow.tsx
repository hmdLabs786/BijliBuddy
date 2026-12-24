"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ShieldCheck,
  Camera,
  Users,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import {
  JUDGE_DEMO_ACCOUNTS,
  type AuthUser,
  type LocalUserAccount,
} from "@/lib/store";

interface AuthFlowProps {
  onboardingCompleted: boolean;
  users: LocalUserAccount[];
  onCompleteOnboarding: () => void;
  onAuthenticate: (
    user: AuthUser,
    options?: {
      loadSample?: "protected145" | "shaheen179" | "high310";
      newAccount?: LocalUserAccount;
    }
  ) => void;
  onContinueGuest: () => void;
}

const SLIDES = [
  {
    icon: ShieldCheck,
    badge: "Protected Cliff Shield",
    title: "Stop Surprise Bills",
    body: "Track your rolling 6-month 200 kWh limit with deterministic NEPRA slab math—zero AI guesswork on PKR totals.",
    tint: "bg-safe-container text-safe",
  },
  {
    icon: Camera,
    badge: "Zero-Storage OCR",
    title: "Scan Bills & Meters in Seconds",
    body: "Snap a photo of any KE or DISCO bill or physical electricity meter. Processed strictly in memory—never saved on a server.",
    tint: "bg-primary-container text-primary",
  },
  {
    icon: Users,
    badge: "EN · Roman Urdu · اردو",
    title: "Built for Every Home in Pakistan",
    body: "Dignified Asaan voice mode for elders, multi-home profiles, fair Kirayedar tenant splitting, and solar payback insights.",
    tint: "bg-scanner text-scanner-deep",
  },
];

export function AuthFlow({
  onboardingCompleted,
  users,
  onCompleteOnboarding,
  onAuthenticate,
  onContinueGuest,
}: AuthFlowProps) {
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState<"login" | "signup">("login");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!onboardingCompleted) {
    const slide = SLIDES[step];
    const Icon = slide.icon;

    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background px-5 py-10">
        <div className="w-full max-w-lg">
          <div className="mb-8 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <img
                src="/bijli-buddy-icon.png"
                alt="Bijli Buddy"
                className="h-9 w-9 rounded-xl object-contain"
              />
              <span className="font-display text-lg font-bold text-on-surface">
                Bijli Buddy
              </span>
            </div>
            <button
              type="button"
              onClick={onCompleteOnboarding}
              className="rounded-full bg-surface px-4 py-2 text-xs font-bold text-on-surface-muted shadow-card transition-colors hover:text-on-surface"
            >
              Skip
            </button>
          </div>

          <div className="card-surface overflow-hidden p-8 sm:p-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
                className="text-center"
              >
                <span
                  className={`mx-auto inline-flex h-16 w-16 items-center justify-center rounded-[22px] ${slide.tint}`}
                >
                  <Icon className="h-8 w-8" />
                </span>
                <p className="mt-5 text-xs font-bold uppercase tracking-wider text-on-surface-muted">
                  {slide.badge}
                </p>
                <h1 className="mt-2 font-display text-[30px] font-bold leading-9 tracking-[-0.7px] text-on-surface">
                  {slide.title}
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-on-surface-muted">
                  {slide.body}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Progress Dots */}
            <div className="mt-8 flex items-center justify-center gap-2">
              {SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setStep(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-2.5 rounded-full transition-all ${
                    idx === step ? "w-8 bg-primary" : "w-2.5 bg-outline-strong"
                  }`}
                />
              ))}
            </div>

            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                if (step < SLIDES.length - 1) setStep((s) => s + 1);
                else onCompleteOnboarding();
              }}
              className="mt-7 inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-full bg-lcd px-6 font-display text-sm font-bold text-on-lcd shadow-dock"
            >
              {step < SLIDES.length - 1 ? "Next" : "Get Started"}
              <ArrowRight className="h-4 w-4 text-primary" />
            </motion.button>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (mode === "signup") {
      if (!name.trim()) {
        setError("Please enter your full name.");
        return;
      }
      if (users.some((u) => u.email.toLowerCase() === trimmedEmail)) {
        setError("An account with this email already exists. Switch to Login.");
        return;
      }
      const account: LocalUserAccount = {
        name: name.trim(),
        email: trimmedEmail,
        password,
        roleLabel: "Local Homeowner",
      };
      onAuthenticate(
        { name: account.name, email: account.email, roleLabel: account.roleLabel },
        { newAccount: account }
      );
      return;
    }

    const found = users.find((u) => u.email.toLowerCase() === trimmedEmail);
    if (!found || found.password !== password) {
      setError("Invalid email or password. Try a Judge Demo account below.");
      return;
    }

    onAuthenticate(
      { name: found.name, email: found.email, roleLabel: found.roleLabel },
      { loadSample: found.sampleKey }
    );
  };

  const handleDemoLogin = (demo: LocalUserAccount) => {
    setMode("login");
    setEmail(demo.email);
    setPassword(demo.password);
    setError(null);
    onAuthenticate(
      { name: demo.name, email: demo.email, roleLabel: demo.roleLabel },
      { loadSample: demo.sampleKey }
    );
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-5 py-10">
      <div className="grid w-full max-w-4xl gap-6 lg:grid-cols-12">
        {/* Left Charcoal Value Panel */}
        <section className="flex flex-col justify-between rounded-[28px] bg-lcd p-8 text-on-lcd shadow-dock lg:col-span-5">
          <div>
            <div className="flex items-center gap-2.5">
              <img
                src="/bijli-buddy-icon.png"
                alt="Bijli Buddy"
                className="h-10 w-10 rounded-xl object-contain"
              />
              <span className="font-display text-xl font-bold text-white">
                Bijli Buddy
              </span>
            </div>
            <h1 className="mt-8 font-display text-3xl font-bold leading-tight text-white">
              Har ghar ke haath mein bijli ka saaf hisaab.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-white/70">
              Local-first workspace stored directly on your device—no cloud lock-in, zero bill photo storage.
            </p>
          </div>

          <ul className="mt-8 space-y-3 text-xs font-medium text-white/80">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#4ADE80]" />
              Deterministic NEPRA & K-Electric slabs
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#4ADE80]" />
              Gemini Vision Bill & Meter OCR
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#4ADE80]" />
              EN, Roman Urdu & اردو Voice Asaan Mode
            </li>
          </ul>
        </section>

        {/* Right White Auth Card */}
        <section className="card-surface p-8 lg:col-span-7">
          {/* Sliding Pill Tabs */}
          <div className="inline-flex rounded-full bg-surface-elevated p-1">
            {(["login", "signup"] as const).map((tab) => {
              const active = mode === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setMode(tab);
                    setError(null);
                  }}
                  className={`relative min-h-10 rounded-full px-6 text-sm font-bold transition-colors ${
                    active ? "text-on-lcd" : "text-on-surface-muted"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="auth-tab-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-lcd"
                    />
                  )}
                  <span className="relative z-10">
                    {tab === "login" ? "Login" : "Sign Up"}
                  </span>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === "signup" && (
              <label className="block">
                <span className="text-xs font-semibold text-on-surface-muted">Full Name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Bilal Khan"
                  className="mt-1.5 min-h-12 w-full rounded-[16px] bg-surface-elevated px-4 text-sm font-medium text-on-surface outline-none focus:ring-2 focus:ring-primary"
                />
              </label>
            )}

            <label className="block">
              <span className="text-xs font-semibold text-on-surface-muted">Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.pk"
                className="mt-1.5 min-h-12 w-full rounded-[16px] bg-surface-elevated px-4 text-sm font-medium text-on-surface outline-none focus:ring-2 focus:ring-primary"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-on-surface-muted">Password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="mt-1.5 min-h-12 w-full rounded-[16px] bg-surface-elevated px-4 text-sm font-medium text-on-surface outline-none focus:ring-2 focus:ring-primary"
              />
            </label>

            {error && (
              <div className="flex items-center gap-2 rounded-[14px] bg-danger-container px-4 py-2.5 text-xs font-semibold text-on-danger-container">
                <AlertTriangle className="h-4 w-4 shrink-0 text-danger" />
                {error}
              </div>
            )}

            <motion.button
              type="submit"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              className="min-h-12 w-full rounded-full bg-primary px-6 font-display text-sm font-bold text-on-primary shadow-card"
            >
              {mode === "login" ? "Sign In" : "Create Local Account"}
            </motion.button>
          </form>

          {/* Judge Demo Autofill Strip */}
          <div className="mt-7 border-t border-outline-subtle pt-5">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-on-surface-muted">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              Judge Demo Autofill (1-Click)
            </p>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {JUDGE_DEMO_ACCOUNTS.map((demo, i) => (
                <motion.button
                  key={demo.email}
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleDemoLogin(demo)}
                  className="rounded-[18px] bg-surface-elevated p-3.5 text-start transition-colors hover:bg-primary-container"
                >
                  <p className="text-xs font-bold text-on-surface">
                    Demo {i + 1} — {i === 0 ? "Protected Family" : "High-Bill Non-Filer"}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-on-surface-muted">
                    {demo.email}
                  </p>
                </motion.button>
              ))}
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between text-xs text-on-surface-muted">
            <span>Demo-grade localStorage auth</span>
            <button
              type="button"
              onClick={onContinueGuest}
              className="font-bold text-on-surface underline underline-offset-4 hover:text-primary"
            >
              Continue as Guest
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
