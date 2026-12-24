# ⚡ Bijli Buddy

> *"Har ghar ke haath mein bijli ka saaf hisaab — Simple, Transparent, Trustworthy."*

A responsive web app and Capacitor-ready Android APK built for **CodeStorm, Hack Day Karachi (Saylani SMIT × MLH)** to help households in Karachi and across Pakistan track load-shedding, understand electricity bills, catch slab jumps early, split shared meters fairly, and reduce monthly costs.

## Key Features
- **Protected 200-Unit Cliff Radar:** Tracks rolling 6-month usage (`≤200 kWh`) to warn before a single spike breaks Protected status and reprices the whole bill.
- **Zero-Storage AI Bill & Meter OCR:** Snap or upload K-Electric / DISCO bill photos (front-page-only bills handled gracefully) and physical meter readings via server-side **Gemini Vision** (`POST /api/scan-bill`, `POST /api/scan-meter`).
- **Deterministic Tariff Engine (`lib/tariff-engine.ts`):** Pure TypeScript slab, surcharge, and tax math (Lifeline, Protected, Unprotected, FC/PHL surcharge, FCA/FFCA, QTA, Electricity Duty 1.5%, GST 18%, PTV/TVL Rs 35, MUCT/KMC Rs 20, Advance Income Tax 7.5% on bills ≥ Rs 25,000 for non-filers, and 5%/10% Late Payment Surcharge) backed by **9/9 passing Vitest unit tests**.
- **Guardrailed AI Copilot & 3-Step Savings Plan:** Context-aware Gemini assistant (`POST /api/chat`) restricted to Pakistani electricity topics, plus `POST /api/optimize-plan` generating scannable savings cards from your custom appliances.
- **Editable Custom Appliances & Slab Simulator:** Add, rename, toggle, delete, or edit wattage (`W`) for any appliance, with live PKR impact and top savings tips.
- **Kirayedar Sub-Meter Splitter:** Fair proportional unit-by-unit split between ground and upper floors with 1-tap WhatsApp receipt sharing.
- **Outage Schedule, Peak Hours & Solar ROI:** 24-hour feeder timeline, peak-hour alerts (6–10 PM), 5 kW on-grid solar payback comparison, UPS cost toggle, and quick `118` / `8119` shortcuts.
- **Asaan Mode & Multilingual UI:** Full **EN | Roman Urdu | اردو (RTL)** support with an accessible, large-tile **Asaan Mode** for everyday smartphone users.
- **Local-First Multi-Home Workspace:** Save multiple home profiles, bill history, and timestamped meter readings in `localStorage` with JSON export.
- **118 / NEPRA Complaint Draft:** Generates a ready-to-copy complaint when billing discrepancies appear.

## Security & Privacy
- **Server-only `GEMINI_API_KEY`:** All 5 AI routes run server-side (`/api/scan-bill`, `/api/scan-meter`, `/api/explain`, `/api/chat`, `/api/optimize-plan`); no keys exposed in client bundles.
- **Zero-storage image processing:** Uploaded bill and meter photos are processed strictly in memory and never stored; account numbers are masked (`****5678`).
- **Input hardening:** Strict Zod validation, allowed MIME check (`jpeg`/`png`/`webp`), 4 MB size limit, in-memory IP rate limiting, AbortController timeouts, and graceful offline fallbacks.

## Judge Demo Accounts
Sign in on the Login screen using either one-click autofill button:
- **Protected Family:** `demo.family@bijlibuddy.pk` / `Bijli@123`
- **High-Bill Non-Filer:** `demo.highbill@bijlibuddy.pk` / `Bijli@123`

*(Guest access and a Skip button on onboarding are also available for instant review.)*

## Tech Stack
- **Web:** Next.js 15 (App Router), TypeScript, Tailwind CSS v4, Framer Motion, Recharts, Lucide React
- **AI & Validation:** Gemini Vision & Text API (`gemini-3.5-flash-lite` default, configurable via `GEMINI_MODEL`), Zod
- **Testing:** Vitest (`9/9` passing)
- **Mobile:** Capacitor Android APK wrapper (`npm run build:apk-web`, `npx cap sync android`)

## Local Setup
1. Install dependencies:
   ```bash
   npm install
