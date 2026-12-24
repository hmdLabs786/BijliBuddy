---
name: "Bijli Buddy"
description: "Calm, airy, borderless consumer utility design system for Bijli Buddy — warm alabaster surfaces, floating charcoal pill navigation, vibrant solar orange gauges, and botanical mint savings cards."
---

## Overview

Bijli Buddy ("Har ghar ke haath mein bijli ka saaf hisaab") is a calm, tactile, Apple Design Award–caliber consumer energy companion built for Karachi (K-Electric) and all of Pakistan (LESCO, IESCO, MEPCO). Designed to feel effortless for both a grandfather and a senior engineer, it replaces boxy utility wireframes with borderless, soft tonal layering, oversized `tabular-nums` display numerals, and generous rounded surfaces.

The visual language is **light-mode-first and borderless**: a warm alabaster/cream canvas (`#F4F1EC`) paired with pure white elevated cards (`#FFFFFF`, `24px–28px` corners, whisper-soft ambient elevation) and zero heavy black outlines. Deep charcoal (`#18181B`) is reserved strictly for the floating pill bottom navigation bar, active pill tabs, and a single hero summary card.

## Colors

Every color role balances calm editorial warmth with high-legibility WCAG AA+ contrast.

- **Canvas & Surfaces:** `#F4F1EC` warm alabaster/cream ground; `#FFFFFF` pure white elevated cards with whisper-soft ambient elevation; `#F9F8F6` subtle warm nested tiles; `#EEF4F8` soft blue-grey wash for the live camera bill-scanner backdrop.
- **Dark Floating Accents:** Deep Charcoal (`#18181B`) strictly for the floating bottom pill dock, active pill tabs, and hero summary card, with `#FFFFFF` foreground.
- **Typography:** `#18181B` primary ink and `#6B7280` crisp muted grey labels.
- **Warm & Botanical Accents:** Warm Solar Orange (`#FF5A1F`) for active arc gauges, segmented energy bars, peak-hour highlights, and primary CTAs; Botanical Green (`#16A34A` with soft mint `#E8F8EE` tint) for Protected Safe status and savings; Soft Coral Red (`#EF4444` with light blush `#FEE2E2` tint) for outages and overcharge alerts; Warm Amber (`#F59E0B`) for near-limit warnings.

```yaml
colors:
  background: "#F4F1EC"
  on-background: "#18181B"
  surface: "#FFFFFF"
  on-surface: "#18181B"
  surface-elevated: "#F9F8F6"
  on-surface-elevated: "#18181B"
  on-surface-muted: "#525866"
  outline: "#E5E7EB"
  outline-strong: "#D1D5DB"
  outline-subtle: "#F0EDE6"
  lcd: "#18181B"
  on-lcd: "#FFFFFF"
  scanner: "#EEF4F8"
  on-scanner: "#18181B"
  scanner-deep: "#5B849B"
  on-scanner-deep: "#151515"
  primary: "#FF5A1F"
  on-primary: "#18181B"
  primary-container: "#FFF0EA"
  on-primary-container: "#9A2B05"
  safe: "#16A34A"
  on-safe: "#18181B"
  safe-container: "#E8F8EE"
  on-safe-container: "#14532D"
  warning: "#F59E0B"
  on-warning: "#18181B"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  danger: "#EF4444"
  on-danger: "#1C1C1C"
  danger-container: "#FEE2E2"
  on-danger-container: "#7F1D1D"
```

## Typography

Clean geometric sans-serif (**Plus Jakarta Sans** for display/headlines and **Inter** for UI copy and tabular numerals) with oversized friendly display numbers (`tabular-nums`) for PKR, kWh, and timers, crisp muted grey labels, and generous whitespace.

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 52px
    fontWeight: 700
    lineHeight: 56px
    letterSpacing: -1.5px
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 38px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -1.1px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 34px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.9px
  headline-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.6px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.6px
  headline-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.4px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: -0.3px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.2px
  body-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 500
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-lg:
    fontFamily: "Inter"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.8px
  mono-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop web views (`1440px`) use an airy centered `1280px` max-width 12-column grid with `24px` gutters and a single-row spacious top header (`Logo left | 5 subtle text tabs center | Utility chip + Asaan/Pro toggle + Get APK button right`). Mobile APK views (`390px`) use a single-column fluid stack with `20px` horizontal padding and a sleek floating dark charcoal pill dock (`rounded-full`) at the bottom where the active icon sits inside a crisp white circle (`bg-surface text-lcd`). Every interactive control maintains `48px+` tap height.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy is established through **borderless soft tonal layering** and whisper-soft ambient elevation — **zero** heavy 1px solid black borders, **zero** dashed boxes, and **zero** boxy wireframes:

- **Level 0 (Alabaster Canvas):** `background` (`#F4F1EC`)
- **Level 1 (Elevated White Cards):** `surface` (`#FFFFFF`) with `rounded-lg` (`24px`) or `rounded-xl` (`28px`) and whisper-soft ambient shadow (`0 4px 24px rgba(24, 24, 27, 0.04)`)
- **Level 2 (Soft Tinted Tiles / Inputs):** `surface-elevated` (`#F9F8F6`), `safe-container` (`#E8F8EE`), `primary-container` (`#FFF0EA`), or `scanner` (`#EEF4F8`)
- **Floating Charcoal Elements:** `lcd` (`#18181B`) reserved strictly for the floating bottom pill dock, active pill tabs, and hero summary card

## Shapes

Generous, friendly consumer hardware radii (`24px–28px` on primary cards, `16px–20px` on nested tiles, `9999px` on floating pill docks, toggles, and status chips).

```yaml
rounded:
  sm: 8px
  DEFAULT: 16px
  md: 20px
  lg: 24px
  xl: 28px
  full: 9999px
```

## Motion & Micro-interaction

Smooth, calm, tactile transitions (`150ms–220ms` `cubic-bezier(0.2, 0, 0, 1)`) for pill switches, toggles, and gauge arcs. No jarring or decorative motion.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Warm, reassuring, and plain-spoken ("Assalam-o-Alaikum, Karachi", "Aap ka bill safe hai — Rs 4,120"). Bilingual fluency across English, Urdu script, and Roman Urdu.
- **Numbers & Units:** Format currency as `Rs 4,120`, consumption as `182 kWh` or `182 / 200 kWh`, and timers as `02h 14m` in `tabular-nums`. Mask account numbers (`****4821`) by default.
- **Do's and Don'ts:**
  - **Do** use borderless white cards (`rounded-lg` / `rounded-xl`) with whisper-soft shadows on the warm alabaster canvas.
  - **Do** use `text-on-primary-container` (`#9A2B05`) or `text-on-safe-container` (`#14532D`) for colored text on light backgrounds, and `text-on-primary` (`#18181B`) on `#FF5A1F` buttons for WCAG AA+ contrast.
  - **Don't** use heavy 1px solid black borders, dashed wireframe boxes, dense bordered tables, or crowded double-row navbars.

## Components

Component implementations live as individual HTML sticker sheet files in `components/`. Each file contains the canonical, styled HTML components with `<!-- COMPONENT: name -->` comment markers.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
