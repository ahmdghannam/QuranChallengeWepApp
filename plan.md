# Quran Challenge Web App — Implementation Plan

## Goal

Create a standalone React + TypeScript web app that mirrors the current Quran Challenge mobile app: its visual design system, English/Arabic content, practice games, scheduling and progress flows, settings, and verified Quran data. Adapt navigation and device-dependent behavior to responsive browser UX without changing the app's core rules.

**Destination:** `D:\Prog24\ReactNative\QuranChallengeWepApp`

The plan has been applied to the initial Vite web app in this repository. This document remains the parity checklist for follow-up work; see `README.md` for run/build instructions and current browser limitations.

## Initial implementation status

- Vite + React + TypeScript app with URL-based navigation, responsive desktop/mobile navigation, keyboard-friendly controls, and local browser persistence.
- Onboarding, Home, Games, schedule setup, History, Settings, timed Guess the Surah, Missing Word, custom sessions, and team/member competition flows.
- English/Arabic UI, RTL direction, light/dark/system themes, reduced motion, theme tokens sourced from the mobile app, and local Quran data.
- Browser notifications are permission-based and limited to scheduled reminders while the site is open; closed-site delivery still needs a push backend.
- `npm run typecheck`, `npm run build`, and the workbook-to-JSON data generation were verified during initial implementation.

## Existing app to mirror D:\Prog24\ReactNative\QuranChallengeApp

Use the React Native project as the behavior and content reference. Preserve these core screens and flows:

- **Onboarding:** explain the app, reminders, and local-data privacy; persist completion.
- **Home:** streak and correct-answer totals, today's rounds/accuracy, quick Surah practice, and the pinned practice mode.
- **Games:** launch or pin any of the four modes:
  - **Guess the Surah:** timed Ayah prompt, answer validation, reveal, next round, and challenge history.
  - **Missing Word:** mask a word in an Ayah, accept an answer, show feedback, and continue.
  - **Custom session:** choose 1–50 rounds and one or both question types.
  - **Competition:** teams or individual players, 2–8 participants, editable names, question count and timer, question types, turn-based scoring, and final scoreboard.
- **Scheduling:** list configured reminders and open fixed-time or random-window setup.
- **Fixed-time setup:** enable/disable and manage one or more daily reminder times.
- **Random setup:** enable/disable a daily window and choose 1–4 triggers per day.
- **History:** review challenge outcomes, modes, dates, Ayah references, and time remaining; filter by outcome and mode.
- **Settings:** English/Arabic, light/dark/system theme, reduced motion, notification test, local-data reset, and privacy statement.
- **Challenge flow:** instant, scheduled, random, and multi-round session entry; loading/error/retry, timer, reveal, result recording, and completion states.

Keep the primary navigation destinations Home, Games, Schedule, and History. Use browser routes for deep links to settings, setup, challenge, and competition screens; ensure refresh and browser back/forward work.

## Design and content parity

Treat `src/theme/palettes.ts`, `src/theme/theme.ts`, `src/theme/layout.ts`, `DESIGN.md`, and the existing shared components as the source of truth.

- Carry across the exact light and dark semantic color tokens, including background, surfaces, primary green, text, outline, success/error/warning, streak, and correct-answer colors.
- Keep surfaces solid, borders quiet, spacing on the existing 4px rhythm, and the same restrained card/button hierarchy. Avoid gradients, glows, and decorative washes.
- Implement tokens as CSS custom properties with semantic names; components should consume tokens rather than hard-coded colors.
- Preserve English/Arabic translation coverage and locale-aware text, dates, numerals, and direction. Apply RTL to layout and directional icons, keep time values LTR where appropriate, and never letter-space Arabic.
- Preserve Quran text exactly as supplied by the existing verified data. Do not paraphrase it or use it as decoration.
- Reuse the current onboarding, header, card, list-row, button, section-label, and dialog patterns, translating safe-area and touch affordances into web equivalents.

## Browser-specific UX and behavior

- **Responsive layout:** retain a comfortable single-column reading experience on phones; use available width for a restrained desktop layout, with a persistent side navigation or equivalent wide-screen navigation and an appropriately compact mobile navigation. Keep text and game controls at a readable maximum width.
- **Navigation:** use real URLs, meaningful route titles, keyboard-accessible links/buttons, and predictable browser history. The primary navigation must remain available without relying on swipe gestures.
- **Persistence:** replace AsyncStorage with a versioned, validated localStorage adapter for preferences, onboarding, pinned mode, challenge configuration, progress, and the existing 100-entry history cap. Keep the data local and provide clear reset behavior. Do not imply that mobile and web data sync automatically.
- **Timers:** use deadline-based timing rather than decrement-only intervals so background-tab throttling does not extend a round. Recompute remaining time on visibility changes and mark timeout once.
- **Sharing:** reproduce the Ayah share card through a browser-rendered image/download flow, using the Web Share API when available and a download/copy fallback otherwise.
- **Reminders:** browser notifications require permission and have platform/browser support limits. A static page cannot guarantee delivery while closed. First implement configuration, validation, and reliable reminders while the site is open; expose permission and support status honestly. If reminders must fire with the site closed, add a service worker plus a push-delivery backend as a separately scoped requirement—do not claim local timers provide that parity.
- **Offline behavior:** bundle the Quran dataset so game rounds can run without a network connection. Add a PWA/service worker only where it improves installability and offline app-shell behavior; do not make background reminder promises through a service worker alone.

## Data and behavior migration

Copy the data source and generation pipeline from the mobile app rather than rebuilding or substituting Quran content:

- `DataFiles/QuranVerses.xlsx`
- `src/data/quranVersesSheet.json`
- `src/data/quranSurahs.ts`
- `scripts/build-quran-data.cjs`

Retain the typed `AyahPayload` shape and the existing local random-Ayah selection behavior. Preserve Surah aliases and answer normalization rules used for Guess the Surah. Before release, verify generated verse rows, verse IDs, Surah references, and Arabic strings against the source workbook.

Port the domain types and rules for challenge records, progress, scheduled/random configuration, sessions, and competitions. Keep storage schema versioning and validation so malformed or older browser data does not silently break a game. Decide explicitly whether importing/exporting data from the mobile app is in scope; localStorage is per browser and does not provide automatic cross-device or cross-app sync.

## Recommended web stack

- Vite + React + TypeScript for a small static web app and fast local development.
- React Router for URL-addressable screens and browser history.
- CSS Modules or organized plain CSS with CSS custom properties for the existing tokens.
- A small typed context/store for preferences and hydrated local state; avoid introducing a large state library unless implementation needs justify it.
- Existing-compatible icon set, web-safe Arabic font fallback/font assets, and native browser form controls styled accessibly.
- Vitest and React Testing Library for unit/component tests; Playwright for browser-level responsive and route-flow checks.

## Proposed structure

```text
src/
  app/                 # App shell, routes, providers, startup hydration
  components/          # Header, navigation, cards, buttons, dialogs, inputs
  features/
    onboarding/
    home/
    games/
    challenge/
    competition/
    scheduling/
    history/
    settings/
  data/                # Quran Surah list and generated verified Ayah data
  hooks/
  i18n/                # English and Arabic dictionaries, direction helpers
  services/             # Browser storage, reminder adapter, data access
  theme/                # Color, spacing, typography, and layout tokens
  types/
  utils/                # Time, answer normalization, word masking, scoring
  styles/
scripts/
DataFiles/
```

Keep the feature rules in typed utilities/services so UI components do not own scheduling math, answer normalization, persistence, or competition scoring.

## Implementation phases

1. **Bootstrap and inventory:** create the Vite React/TypeScript app in this repository; configure scripts, lint/type checks, tests, and route fallback for deployment. Copy the verified data assets and inspect licensing/attribution requirements before publishing.
2. **Theme and app shell:** implement semantic light/dark tokens, responsive navigation, header, common UI primitives, locale/direction handling, reduced-motion support, and accessible focus/hover/pressed states.
3. **Data and persistence:** port domain types, Quran data access, answer/word utilities, versioned localStorage, onboarding and preference hydration, reset behavior, and error states.
4. **Read-only/core pages:** build onboarding, Home, Games, Scheduling overview, History, and Settings; verify the responsive layouts and translations before game complexity is added.
5. **Practice games:** implement Guess the Surah, Missing Word, custom sessions, and team/member competition with the same validation, timers, scoring, results, history recording, and retry behavior as the mobile app.
6. **Scheduling and browser capabilities:** implement fixed/random configuration and validation; add opt-in browser notifications with explicit permission/support UI. Revisit closed-site reminders only if a push backend is approved.
7. **Quality and release:** test English/Arabic and LTR/RTL, light/dark/system themes, phone/tablet/desktop widths, keyboard-only use, screen-reader labels, reduced motion, storage reload/reset, timers after tab suspension, and deployment refresh/deep links. Document browser reminder limitations and data privacy.

## Validation and acceptance criteria

- Type-check, lint, and tests pass; production build succeeds and direct route loads work after refresh.
- Both palettes match the source semantic values and all components use the theme tokens.
- All listed pages and four game modes are reachable and preserve existing game rules.
- Arabic is readable and correctly mirrored; English remains LTR; switching locale/theme persists after reload.
- Quran data is bundled, complete, and unchanged from the verified source; games remain usable offline.
- Progress, pinned mode, settings, schedule configuration, reset, history filters, and challenge results behave correctly across reloads.
- Timers remain accurate after background-tab throttling, and each completed/failed round is recorded once.
- Reminder configuration and browser permission behavior are tested on supported browsers, with no misleading promise of closed-site delivery.
- Layout remains usable on phone and desktop sizes and controls are operable by keyboard with visible focus.
