import { ShieldCheck, Zap, AlertTriangle } from "lucide-react";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background text-on-background px-5 py-10 sm:px-6 lg:py-16">
      <div className="mx-auto max-w-[1280px] space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-lcd text-on-lcd shadow-card">
              <Zap className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold tracking-tight text-on-surface">
                Bijli Buddy
              </h1>
              <p className="text-sm text-on-surface-muted">
                Har ghar ke haath mein bijli ka saaf hisaab
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-2 rounded-full bg-safe-container px-4 py-2 text-sm font-semibold text-on-safe-container">
            <ShieldCheck className="h-4 w-4 text-safe" />
            Phase 1 Ready
          </span>
        </header>

        <section className="grid gap-6 md:grid-cols-12">
          <div className="card-surface p-7 md:col-span-7">
            <p className="text-sm font-medium text-on-surface-muted">
              Assalam-o-Alaikum, Karachi
            </p>
            <h2 className="mt-2 font-display text-[38px] font-bold leading-[42px] tracking-[-1.1px] text-on-surface sm:text-[52px] sm:leading-[56px] sm:tracking-[-1.5px] tabular-nums">
              Rs 4,120
            </h2>
            <p className="mt-3 text-base text-on-surface-muted">
              Aap ka bill safe hai — <span className="font-semibold text-on-surface tabular-nums">182 / 200 kWh</span> used this cycle.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <span className="inline-flex min-h-12 items-center rounded-full bg-primary px-6 text-sm font-semibold text-on-primary">
                Solar Orange Primary
              </span>
              <span className="inline-flex min-h-12 items-center rounded-full bg-lcd px-6 text-sm font-semibold text-on-lcd">
                Charcoal Pill Accent
              </span>
            </div>
          </div>

          <div className="grid gap-4 md:col-span-5">
            <div className="rounded-[24px] bg-safe-container p-6">
              <p className="text-sm font-semibold text-on-safe-container">
                Protected Status
              </p>
              <p className="mt-1 font-display text-2xl font-bold text-on-safe-container tabular-nums">
                Safe · 18 kWh left
              </p>
            </div>

            <div className="rounded-[24px] bg-danger-container p-6">
              <div className="flex items-center gap-2 text-on-danger-container">
                <AlertTriangle className="h-4 w-4 text-danger" />
                <p className="text-sm font-semibold">Alert Token Preview</p>
              </div>
              <p className="mt-1 font-display text-2xl font-bold text-on-danger-container tabular-nums">
                02h 14m
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
