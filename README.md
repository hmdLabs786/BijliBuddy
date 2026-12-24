# Bijli Buddy

> **Har ghar ke haath mein bijli ka saaf hisaab**

A calm, bilingual electricity companion built for **Karachi (K-Electric)** and all of **Pakistan (`LESCO`, `IESCO`, `MEPCO`, `HESCO`, `SEPCO`, `PESCO`)**. Bijli Buddy helps families audit bills, avoid the 200-unit Protected slab cliff, track real meter pace, split tenant bills fairly, and evaluate 5 kW rooftop solar payback—with **zero LLM arithmetic** on PKR totals.

---

## Why Bijli Buddy?

Electricity bills in Pakistan are hard to verify: a single summer spike above **200 kWh** removes the Protected discount for **6 consecutive months**, crossing **300 → 301 kWh** or **Rs 25,000** triggers steep slab/tax jumps (7.5% Advance Income Tax for non-active filers), and late payment adds **+5% to +10%**. Bijli Buddy turns dense utility bills into clear, trustworthy numbers anyone in the family can understand.

---

## Key Features

- **Protected 200-Unit Cliff Radar** — Rolling 6-month eligibility shield, arc gauge, segmented usage bar, and 7-Day / 6-Month Recharts trends.
- **Zero-Storage Gemini Vision Bill & Meter OCR** — Scans bill photos (`POST /api/scan-bill`) and physical electricity meter digits (`POST /api/scan-meter`) strictly in memory. Gracefully handles front-page-only KE e-bills and offline sample bills.
- **Deterministic Pakistan Tariff Engine (`lib/tariff-engine.ts`)** — Uniform Lifeline, Protected, and Unprotected residential slabs, FC/FCA/QTA surcharges, 1.5% Electricity Duty, 18% GST, PTV fee, MUCT (Rs 20 KE), previous dues, 7.5% AIT threshold, and 5%/10% late payment surcharges. Verified with **9/9 Vitest unit tests**.
- **Guardrailed AI Copilot (`POST /api/chat`)** — Context-aware electricity assistant strictly scoped to Pakistani electricity, tariffs, load-shedding, solar, and energy saving (politely declines off-topic queries) with deterministic offline fallbacks.
- **Custom Appliance Calculator & AI Savings Plan (`POST /api/optimize-plan`)** — Inline editable wattage/name, enable/disable toggles, 8 Pakistani appliance presets, slab-jump delta simulator, and a 3-step visual savings plan card.
- **Kirayedar Sub-Meter Splitter** — Fair proportional split between Ground/Main and Upper/Sub-meter floors with a 1-tap WhatsApp receipt summary.
- **Outage Schedule, Peak Hours & 5 kW Solar ROI** — 24-hour feeder timeline, 6–10 PM peak warnings, UPS/generator cost toggle, live Grid vs Solar payback estimate, `118` helpline, and `8119` SMS alert guide.
- **Asaan Mode & Multilingual RTL (`EN | Roman | اردو`)** — High-legibility elder-friendly mode with full UI translation and automatic Urdu RTL direction.
- **Local-First Multi-Home Workspace (`lib/store.ts`)** — Persistent `localStorage` profiles, saved bill history, meter reading log with `+kWh/day` delta, and JSON export.

---

## Security Highlights

- **Server-only `GEMINI_API_KEY`** — Never exposed to the browser or client bundle.
- **Strict Zod validation** (`lib/validation.ts`) — Bounds-checks kWh (`0–50,000`), tolerates `null`/missing front-page-only fields, and masks account numbers to `last 4 digits` (`****5678`).
- **Upload hardening** — Allows only `image/jpeg`, `image/png`, and `image/webp` up to **4 MB** (`415` / `413` on violation).
- **IP rate limiting & timeouts** — Sliding-window in-memory rate limiter (`429`) and `AbortController` timeouts on every Gemini call.
- **Zero-storage OCR** — Images are processed purely in RAM and never written to disk or external storage.
- **Prompt-injection defense** — Bill and meter images are treated strictly as untrusted data; all currency math runs deterministically in TypeScript.

---

## Judge Demo Accounts (1-Click Autofill)

Built-in demo accounts on the Login screen (localStorage-based demo auth):

| Profile | Email | Password | Preloaded Bill |
| --- | --- | --- | --- |
| **Demo 1 — Protected Family** | `demo.family@bijlibuddy.pk` | `Bijli@123` | `SAMPLE_BILL_PROTECTED_145` (145 kWh, Protected) |
| **Demo 2 — High-Bill Non-Filer** | `demo.highbill@bijlibuddy.pk` | `Bijli@123` | `SAMPLE_BILL_HIGH_310` (310 kWh, 7.5% AIT tip) |

You can also click **Skip** / **Continue as Guest** at any time to explore the full app immediately.

---

## Environment Variables

Copy `.env.example` to `.env.local`:

```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
NEXT_PUBLIC_API_BASE_URL=
NEXT_PUBLIC_APK_DOWNLOAD_URL=
```

- `GEMINI_API_KEY`: Required on the server for live OCR and Gemini AI responses (routes fall back gracefully when unset).
- `GEMINI_MODEL`: Optional override (defaults to `gemini-3.5-flash-lite`).
- `NEXT_PUBLIC_API_BASE_URL`: Optional API origin prefix for static Capacitor mobile builds.
- `NEXT_PUBLIC_APK_DOWNLOAD_URL`: Optional direct URL for packaged Android APK downloads.

---

## Commands

```bash
# Install dependencies
npm install

# Run deterministic tariff engine unit tests (9/9)
npm test

# Start local dev server
npm run dev

# Build production server bundle (Vercel)
npm run build

# Export static web bundle for Capacitor Android APK
npm run build:apk-web

# Sync web export into Capacitor Android project
npm run cap:sync
```

---

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling & Motion:** Tailwind CSS v4, Framer Motion, Lucide Icons, Recharts
- **AI & Validation:** Gemini Vision & REST API (`gemini-3.5-flash-lite`), Zod v4
- **Testing & Mobile:** Vitest, Capacitor 8 (`android/`)
