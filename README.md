<div align="center">

<img src="./public/bijli-buddy-icon.png" alt="Bijli Buddy Logo" width="84" height="84" />

# Bijli Buddy

**Har ghar ke haath mein bijli ka saaf hisaab — Simple, Transparent, Trustworthy.**

A full-stack electricity assistant for households in Karachi and across Pakistan—combining **zero-storage Gemini Vision OCR** with a **deterministic TypeScript tariff engine** to audit bills, track the 200-unit Protected cliff, split tenant sub-meters fairly, and plan around load shedding.

![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-9%2F9_Passing-16A34A?style=flat-square&logo=vitest&logoColor=white)
![Gemini](https://img.shields.io/badge/Gemini_API-Vision_%26_Chat-FF5A1F?style=flat-square&logo=googlegemini&logoColor=white)

**[Live Demo](https://bijlibuddy-hm.vercel.app/)** · **[GitHub Repository](https://github.com/hmdLabs786/BijliBuddy)**

*Built for **CodeStorm — Hack Day Karachi** (Saylani SMIT × MLH) · Track 5: Bijli Buddy (Energy Solutions)*

</div>

---

## The Problem

Households in Karachi and across Pakistan face surprise electricity bills every month—not just from high usage, but from:
- **The 200-Unit Protected Cliff:** Crossing 200 kWh even once in a rolling 6-month window breaks Protected status and reprices the entire bill at a significantly higher tariff.
- **Confusing Surcharges & Taxes:** Printed bills mix base slab charges with FC/PHL surcharge, FCA/FFCA, QTA, Electricity Duty (1.5%), GST (18%), PTV fee (Rs 35), MUCT/KMC (Rs 20), 7.5% Advance Income Tax (non-filers on bills ≥ Rs 25,000), and 5%/10% late payment surcharges.
- **Flat-Rate Online Calculators:** Most existing tools simply multiply a single flat rate per unit instead of modeling real NEPRA/KE progressive slabs.
- **Shared Meter Disputes & Load Shedding:** Families with ground/upper portions struggle to divide shared bills fairly, while peak hours (6–10 PM) and daily load-shedding windows make appliance planning difficult.

## Our Solution: AI Reads, Deterministic Math Audits

Bijli Buddy deliberately **separates AI from arithmetic** so users get the speed of multimodal AI without billing hallucinations:

| Layer | Responsibility | Tech |
| :--- | :--- | :--- |
| **Multimodal Extraction** | Reads K-Electric / DISCO bill photos (including front-page-only e-bills) & physical meter digits in memory | Gemini Vision REST API (`gemini-3.5-flash-lite`) |
| **Deterministic Tariff Engine** | Computes exact progressive slabs, surcharges, taxes, Protected eligibility, late fees & tenant splits | Pure TypeScript (`lib/tariff-engine.ts`) + **9/9 Vitest unit tests** |
| **Hardened API Gateway** | Protects API keys, enforces MIME/size limits, rate limits requests, validates schemas & handles fallbacks | 5 Next.js App Router server routes + Zod v4 |
| **Local-First Workspace** | Persists multi-home profiles, custom appliances, saved bill audits & timestamped meter logs privately | Browser `localStorage` + JSON Export |

---

## Key Features

- **Protected 200-Unit Cliff Radar** — Tracks rolling 6-month consumption against the 200 kWh shield and warns how much headroom remains (or which prior spike broke Protected eligibility).
- **Zero-Storage Bill & Meter Photo OCR** — Upload or snap a bill photo (`POST /api/scan-bill`) or physical electricity meter (`POST /api/scan-meter`) to extract readings automatically without storing images on any server. Gracefully handles front-page-only KE e-bills when itemized taxes are on the back page.
- **Deterministic Bill Auditor & 118 / NEPRA Complaint Draft** — Compares printed charges against engine-audited math across `KE`, `LESCO`, `IESCO`, `MEPCO`, `HESCO`, `SEPCO`, and `PESCO`, and drafts a ready-to-copy 118 / NEPRA complaint when discrepancies appear.
- **Guardrailed Gemini AI Copilot & 3-Step Savings Plan** — Context-aware assistant (`POST /api/chat`) strictly scoped to Pakistani electricity, tariffs, load shedding, solar ROI, and appliances—politely declining off-topic prompts in English, Roman Urdu, or Urdu. One click in the calculator generates a scannable 3-step savings plan (`POST /api/optimize-plan`).
- **Editable Custom Appliances & Slab Simulator (`Hisaab`)** — Add, rename, toggle, delete, or edit wattage (`W`) for any household appliance (with quick presets), see live slab-jump savings, and sync totals straight to the Solar ROI view.
- **Kirayedar Sub-Meter Splitter** — Fair proportional unit-by-unit split between ground and upper floors, outputting a balanced total with a 1-tap **WhatsApp receipt share**.
- **Load Shedding Timeline, Peak Hours & 5 kW Solar ROI** — Color-coded 24-hour feeder schedule (ON / Peak 6–10 PM / Load Shedding), 5 kW on-grid solar payback comparison, UPS cost toggle, and quick `118` / `8119` shortcuts.
- **Dignified Asaan Mode & Multilingual UI** — Full **English | Roman Urdu | اردو (RTL)** support with a locked, full-width, high-legibility **Asaan Mode** designed for everyday smartphone users who prefer clear visual blocks over dense tables.
- **Onboarding & Multi-Home Workspace** — Smooth 3-step onboarding (skippable), multi-home switching, reading-history deduplication, and JSON backup/reset controls.

---

## Security & Privacy Highlights

- **Server-only `GEMINI_API_KEY`:** All 5 AI endpoints (`/api/scan-bill`, `/api/scan-meter`, `/api/explain`, `/api/chat`, `/api/optimize-plan`) execute server-side; no API key is ever exposed in client bundles.
- **Zero-storage image processing:** Uploaded bill and meter photos are processed strictly in memory and discarded immediately after extraction.
- **Account number masking:** Consumer account numbers are masked in the UI (`****5678` / `****1627`).
- **Strict request hardening:** Zod v4 schema validation, MIME allowlist (`image/jpeg`, `image/png`, `image/webp`), `4 MB` upload cap, in-memory IP sliding-window rate limiting, `AbortController` timeouts, and safe error responses with no leaked stack traces.
- **Strict AI topic guardrail:** System-prompt boundary keeps the copilot focused solely on Pakistani energy topics, with clean offline fallbacks if the key or network is unavailable.

---

## Judge Demo Accounts

Use the **one-click autofill buttons** on the Login screen (or click *Continue as Guest*):

| Profile | Email | Password | Sample Context |
| :--- | :--- | :--- | :--- |
| **Protected Family (Karachi)** | `demo.family@bijlibuddy.pk` | `Bijli@123` | `145 kWh` · All 6 prior months ≤ 200 kWh (Protected) |
| **High-Bill Non-Filer** | `demo.highbill@bijlibuddy.pk` | `Bijli@123` | `310 kWh` · 300→301 slab jump & 7.5% AIT alert |

---

## Tech Stack

- **Frontend:** Next.js 15 (App Router), React, TypeScript, Tailwind CSS v4, Framer Motion, Recharts, Lucide React
- **Backend / AI:** Next.js Route Handlers, Google Gemini API (`gemini-3.5-flash-lite` default, configurable via `GEMINI_MODEL`), Zod v4
- **Testing:** Vitest (`9/9` deterministic tariff engine tests passing)
- **Mobile Packaging:** Capacitor Android wrapper (`capacitor.config.ts`, `npm run build:apk-web`, `npm run cap:sync`)

---

## Project Structure

```text
BijliBuddy/
├── app/
│   ├── api/
│   │   ├── scan-bill/route.ts       # Zero-storage Gemini Vision bill OCR + audit
│   │   ├── scan-meter/route.ts      # Zero-storage Gemini Vision meter OCR
│   │   ├── chat/route.ts            # Guardrailed electricity-only AI Copilot
│   │   ├── explain/route.ts         # Plain-language bill explainer (EN/Roman/UR)
│   │   └── optimize-plan/route.ts   # Structured 3-step AI savings plan
│   ├── layout.tsx                   # App shell & Google Fonts
│   └── page.tsx                     # Root client entry
├── components/
│   ├── AppShell.tsx                 # Responsive nav, mode lock, i18n, modals
│   ├── AuthFlow.tsx                 # 3-step onboarding & Judge Demo login/signup
│   ├── BijliCopilot.tsx             # Floating AI chat drawer
│   ├── ui/ThemedSelect.tsx          # Custom themed accessible dropdown
│   └── views/                       # Home, Scan, Meter, Calc, Solar, Asaan views
└── lib/
    ├── tariff-engine.ts             # Pure deterministic Pakistan slab/tax engine
    ├── tariff-engine.test.ts        # 9 Vitest unit tests
    ├── validation.ts                # Zod schemas, rate limiter, CORS helpers
    ├── store.ts                     # Local-first multi-home workspace store
    ├── i18n.ts                      # EN / Roman Urdu / Urdu (RTL) dictionary
    ├── mock-feeders.ts              # Karachi feeder load-shedding schedules
    └── sample-bills.ts              # Verified offline sample bill fixtures

```
## Local Setup

# 1. Clone & install
git clone [https://github.com/hmdLabs786/BijliBuddy.git](https://github.com/hmdLabs786/BijliBuddy.git)
cd BijliBuddy
npm install

# 2. Configure environment
cp .env.example .env.local
# Add your key to .env.local:
# GEMINI_API_KEY=your_google_ai_studio_key
# GEMINI_MODEL=gemini-3.5-flash-lite   # optional override
# NEXT_PUBLIC_API_BASE_URL=            # optional for Capacitor APK

# 3. Verify & run
npm test        # Run all 9 tariff engine unit tests
npm run dev     # Start local server at http://localhost:3000
npm run build   # Production build check

## What's Next

Direct Android APK Release: Compile and publish the synced Capacitor Android project (android/) as a downloadable .apk on GitHub Releases once off-event network constraints clear.

Live Feeder Data & Alerts: Integrate official utility outage feeds and push notifications where APIs become publicly available.

Multi-Month Bill OCR Trends: Automatically aggregate scanned back-page tax breakdowns into year-over-year savings reports.

Made in Karachi for CodeStorm — Hack Day Karachi (Saylani SMIT × MLH)
