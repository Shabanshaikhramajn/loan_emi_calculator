# Loan EMI Calculator

![Loan EMI Calculator screenshot](docs/screenshot.png)

A loan EMI (Equated Monthly Instalment) calculator built with **React 19 + TypeScript**, structured the way a large production codebase would be: feature modules with clean-architecture layers, dependency injection, a typed English/Hindi localization system, and **138 automated tests**.

Enter a loan amount, interest rate and tenure, and get the monthly EMI, total interest, total payment, an animated principal-vs-interest chart and a full repayment schedule. Every calculation is saved to a history you can search, filter, reuse, delete (with undo) or clear.

Everything runs in the browser — no backend, no network calls. History and preferences are kept in `localStorage`.

---

## Table of contents

1. [Features](#features)
2. [Getting started](#getting-started)
3. [Folder structure](#folder-structure)
4. [Architecture](#architecture)
5. [SOLID principles in this codebase](#solid-principles-in-this-codebase)
6. [Design patterns](#design-patterns)
7. [What happens when you press "Calculate EMI"](#what-happens-when-you-press-calculate-emi)
8. [Localization (English / Hindi)](#localization-english--hindi)
9. [Animations and interactivity](#animations-and-interactivity)
10. [Constants: where every value lives](#constants-where-every-value-lives)
11. [Testing](#testing)
12. [How EMI is calculated](#how-emi-is-calculated)
13. [Extending the app](#extending-the-app)

---

## Features

**Calculator**
- Loan amount, annual interest rate and tenure inputs, each paired with a **slider** bound to the same value.
- The amount field shows **Indian digit grouping while you type** (`1000000` → `10,00,000`).
- Tenure in **years or months**; switching units converts the value (20 years → 240 months).
- Two calculation methods: **reducing balance** (the standard bank EMI) and **flat rate**.
- **Quick-start presets**: home, car, personal and education loans, filled in with one click.
- **Live validation** with clear, translated messages; invalid fields shake when you try to submit.
- A **"results are stale" badge** appears when you change inputs after calculating.

**Results**
- Monthly EMI, total interest, total payment and principal, with **count-up animations**.
- An **animated donut chart**; hover a segment or legend item to highlight it.
- **Repayment schedule** with yearly and monthly views. The yearly view shows a bar of how each year's payments split between principal and interest.

**History**
- Each successful calculation is saved automatically and confirmed with a **toast notification**.
- The History page lists every saved calculation (search, reuse, delete with undo, clear all).
- **Search** by amount, rate or EMI, and **filter** by method.
- **Reuse** loads an entry back into the calculator and shows its result straight away.
- **Delete with Undo**: the notification has an Undo button.
- **Clear all**, behind an accessible confirmation dialog.

**App-wide**
- **English and Hindi**, switchable at any time and remembered between visits.
- **Light and dark themes**, defaulting to your operating system's setting.
- Two pages (**Calculator, History**) plus a 404 page, with animated page transitions.
- The desktop layout fits one screen: header and footer stay in place and the schedule scrolls inside its panel, so the page itself never needs scrolling. On phones the layout stacks and scrolls normally.
- **Responsive** from 320 px phones to wide desktops.
- **Accessible**: keyboard-operable controls (arrow keys move through segmented controls), screen-reader labels, focus management in the dialog, a skip link, and full support for `prefers-reduced-motion`.

---

## Getting started

Requires **Node.js 20 or later**.

```bash
npm install
npm run dev
```

Then open the URL it prints (usually <http://localhost:5173>).

> **Note:** always run `npm install` on the machine where you'll run the app. The bundler (Vite/Rolldown) installs a native binary for your operating system and CPU, so a `node_modules` folder copied from another OS (for example Linux → macOS) fails with *"Cannot find native binding"*. If you see that error, delete `node_modules` and `package-lock.json`, then run `npm install` again.

| Script | What it does |
|---|---|
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Type-check everything (app + tests), then build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Type-check only |
| `npm run lint` | Lint with oxlint |
| `npm test` | Run all tests once |
| `npm run test:watch` | Re-run tests when files change |
| `npm run test:ui` | Open the Vitest browser UI |

---

## Folder structure

The code is organized **by feature first, then by layer**, the same way large backends are organized into modules (a NestJS or Spring module, for example, owns its own controllers, services and repositories). Each feature can be understood, tested and changed on its own.

```
src/
├── main.tsx                      # Entry point: mounts <App /> and loads global styles
│
├── app/                          # COMPOSITION ROOT: the only layer that knows about everything
│   ├── App.tsx                   # Builds the DI container once, renders providers + layout
│   ├── container.ts              # createContainer(): picks concrete implementations and wires them
│   ├── routes.ts                 # Route table and navigation items
│   ├── providers/
│   │   ├── AppProviders.tsx      # Stacks every provider in dependency order
│   │   └── CalculatorWithHistory.tsx  # Mediator: records each calculation into history
│   ├── layout/                   # AppLayout, Header, NavBar, LanguageSwitcher, ThemeToggle, Footer
│   └── __tests__/                # Integration tests (App) and container wiring tests
│
├── pages/                        # SCREENS: compose features into pages
│   ├── CalculatorPage.tsx
│   ├── HistoryPage.tsx
│   ├── NotFoundPage.tsx
│   ├── hooks/useHistoryActions.ts  # Cross-feature flows: reuse, delete + undo, clear all
│   └── pages.css
│
├── features/                     # BUSINESS FEATURES: one folder per bounded context
│   ├── loan-calculator/
│   │   ├── index.ts              # Public API; everything else is private to the feature
│   │   ├── domain/               # Pure business rules: no React, no storage, no UI text
│   │   │   ├── constants/        # LOAN_LIMITS, CALCULATION_METHOD
│   │   │   ├── entities/         # Loan (value object), EMIResult
│   │   │   ├── validation/       # LoanValidator, validation codes and types
│   │   │   ├── errors/           # ValidationError
│   │   │   └── contracts/        # ILoanCalculationStrategy (interface)
│   │   ├── application/          # Use cases built on the domain
│   │   │   ├── strategies/       # ReducingBalanceStrategy, FlatRateStrategy
│   │   │   ├── factories/        # CalculationStrategyFactory
│   │   │   └── services/         # EMICalculatorService (facade)
│   │   ├── presentation/         # React side of the feature
│   │   │   ├── state/            # Pure reducer, form helpers, context, provider, hook
│   │   │   ├── components/       # EMIForm, ResultsPanel, BreakdownChart, ScheduleTable, …
│   │   │   ├── hooks/            # useValidationMessage (error code → translated text)
│   │   │   ├── constants/        # Slider ranges, presets, label keys
│   │   │   ├── utils/            # summarizeByYear
│   │   │   └── styles/           # calculator.css
│   │   └── __tests__/
│   │
│   └── history/
│       ├── index.ts
│       ├── domain/               # HistoryRecord, IHistoryRepository (interface)
│       ├── application/          # HistoryService
│       ├── infrastructure/       # StorageHistoryRepository (implements the interface)
│       ├── presentation/         # Provider, list/item/toolbar components, filter util, styles
│       └── __tests__/
│
├── core/                         # PLATFORM SERVICES: framework-level, feature-agnostic
│   ├── config/                   # APP_CONFIG, STORAGE_KEYS
│   ├── storage/                  # IKeyValueStorage, BrowserStorage, MemoryStorage
│   ├── router/                   # Tiny hash router: store, hooks, <Router>, <NavLink>, ROUTES
│   ├── i18n/                     # Dictionaries, typed t(), provider, locale-aware formatters
│   │   └── locales/              # en.ts (source of truth), hi.ts
│   ├── theme/                    # Light/dark theme provider
│   ├── utils/                    # round2, clamp, MONTHS_PER_YEAR
│   └── __tests__/
│
├── shared/                       # REUSABLE UI KIT: no business knowledge
│   ├── components/               # Button, Card, NumberField, RangeSlider, SegmentedControl,
│   │                             # AnimatedNumber, ConfirmDialog, toast/
│   ├── hooks/                    # useMediaQuery, usePrefersReducedMotion, useAnimatedNumber
│   ├── utils/                    # cx(), staggerStyle(), amount input formatting
│   ├── constants/                # Animation timings, breakpoints, keyboard keys
│   ├── styles/                   # tokens, base, animations, components, layout
│   └── __tests__/
│
└── test/
    └── setup.ts                  # Global test setup (jest-dom, browser stubs, isolation)
```

### The dependency rule

Imports only point **downwards**. A lower layer never imports from a higher one:

```
   app        composition root: builds and wires everything
    ↓
  pages       screens: combine features
    ↓
 features     loan-calculator, history (talk to each other only via index.ts)
    ↓
  shared      UI kit
    ↓
   core       config, storage, router, i18n, theme, utils
```

Inside each feature the same rule applies: `presentation → application → domain`, while `infrastructure` *implements* interfaces the domain defines. The **domain layer imports nothing from React, storage or the UI**, which is why it can be unit-tested in milliseconds and could be reused on a server unchanged.

Features also never reach into each other's internals. The history feature uses the calculator's types only through `@/features/loan-calculator` (its `index.ts`), and the two are connected in `app/providers/CalculatorWithHistory.tsx`, so neither depends on the other's state.

Imports use the `@/` path alias (`@/features/history` rather than `../../../features/history`), configured in both `tsconfig.app.json` and `vite.config.ts`.

---

## Architecture

| Layer | Responsibility | Examples | May depend on |
|---|---|---|---|
| **Domain** | Business rules and data, framework-free | `Loan`, `EMIResult`, `LoanValidator`, `ILoanCalculationStrategy`, `IHistoryRepository` | nothing (plus `core/utils`) |
| **Application** | Use cases that orchestrate the domain | `EMICalculatorService`, `HistoryService`, the strategies, the factory | domain |
| **Infrastructure** | Talks to the outside world (storage) | `StorageHistoryRepository`, `BrowserStorage` | domain interfaces |
| **Presentation** | React state and components | `CalculatorProvider`, `EMIForm`, `HistoryList` | application, domain, shared, core |

### Dependency injection without a library

`app/container.ts` is the **composition root**, the one place where concrete classes are chosen:

```ts
const storage = overrides.storage ?? createDefaultStorage();     // localStorage or in-memory fallback
return {
  storage,
  calculatorService: new EMICalculatorService(),
  historyService: new HistoryService(new StorageHistoryRepository(storage)),
};
```

`AppProviders` then passes each service into its feature's provider as a prop (`<HistoryProvider service={…}>`). Features never construct their own dependencies and never read globals. That's why tests can render the entire app with `createContainer({ storage: new MemoryStorage() })` and get a fully isolated instance.

### State management

- **Calculator state** lives in a **pure reducer** (`calculatorReducer.ts`): plain functions with no React, covered by plain unit tests. The provider only adds intent-revealing actions (`setField`, `calculate`, `applyPreset`, …).
- **Validation errors are derived, not stored.** On every render the provider asks the service for errors in the current form, so errors can never drift out of sync with the inputs.
- Calculator state sits **above the router**, so form values and results survive moving between pages.
- **History state** mirrors the repository; every mutation goes through the service and then refreshes.

---

## SOLID principles in this codebase

| Principle | Where you can see it |
|---|---|
| **Single Responsibility** | `LoanValidator` only validates; each strategy only computes; `StorageHistoryRepository` only persists; `NumberField` only renders an input and knows nothing about loan rules. |
| **Open/Closed** | New calculation method = one new strategy class + one factory registry line. New validation rule = one entry in the `FIELD_RULES` table. New language = one locale file + one registry entry. No existing code is edited. |
| **Liskov Substitution** | `ReducingBalanceStrategy` and `FlatRateStrategy` are fully interchangeable wherever an `ILoanCalculationStrategy` is expected; the test suite even substitutes a fake strategy. `MemoryStorage` and `BrowserStorage` substitute for each other the same way. |
| **Interface Segregation** | Small, focused contracts: `IKeyValueStorage` has 3 methods, `IHistoryRepository` 4, `ILoanCalculationStrategy` 1. |
| **Dependency Inversion** | `EMICalculatorService` receives its validator and strategy resolver; `HistoryService` receives a repository plus injectable id generator and clock; repositories and preference providers receive `IKeyValueStorage`. Concrete classes are chosen only in `container.ts`. |

---

## Design patterns

| Pattern | Where | Why |
|---|---|---|
| **Strategy** | `ILoanCalculationStrategy` → `ReducingBalanceStrategy`, `FlatRateStrategy` | Swap the EMI algorithm without changing callers |
| **Factory** | `CalculationStrategyFactory` | One registry maps a method name to a strategy |
| **Repository** | `IHistoryRepository` → `StorageHistoryRepository` | Separates *what* history is from *where* it is stored |
| **Adapter** | `BrowserStorage` wraps the Web Storage API behind `IKeyValueStorage` | Normalizes a throwing browser API into a safe interface |
| **Facade** | `EMICalculatorService` | One entry point hides validation, strategy selection and calculation |
| **Composition root / DI** | `createContainer()` + provider props | Dependencies are built once and injected, never looked up |
| **Mediator** | `CalculatorWithHistory` | Connects the calculator and history features without coupling them |
| **Observer** | Hash-router store (`subscribe` + `getSnapshot`), toast system | Components subscribe to changes instead of polling |
| **Value Object** | `Loan` (immutable, private constructor, named factories) | Loan terms can't be partially built or mutated |
| **Reducer / state machine** | `calculatorReducer` | Every state transition is explicit, pure and testable |

---

## What happens when you press "Calculate EMI"

1. `EMIForm` calls the page's `onSubmit`, and `CalculatorPage` calls `calculate()` from `useCalculator()`.
2. `CalculatorProvider` already has the derived errors for the current form. If any exist, it dispatches `SUBMIT_REJECTED`: every field becomes "touched" (so errors show) and the shake counter increments (so invalid fields shake).
3. Otherwise it calls `EMICalculatorService.calculate(request)`:
   - `LoanValidator.validate()` runs as a final guard;
   - `CalculationStrategyFactory` returns the strategy for the selected method;
   - the strategy computes the EMI and builds the month-by-month schedule.
4. The reducer stores `{ id, request, result }`. The incrementing `id` is used as a React `key`, so the results panel remounts and replays its animations.
5. The provider fires `onCalculated`. `CalculatorWithHistory` (the mediator) saves the entry through `HistoryService` and shows the "Calculation saved to history" toast.
6. On narrow screens, the page smoothly scrolls the results into view.

---

## Localization (English / Hindi)

The app ships a small, **type-safe i18n system** in `src/core/i18n/` with no extra library.

**How it works**
- `locales/en.ts` is the **source of truth**. The `TranslationKey` type is derived from its structure, so `t("form.amout.label")` (a typo) is a **compile error**.
- `locales/hi.ts` is typed as `TranslationDictionary`, so a missing Hindi key is also a compile error.
- `t(key, params)` fills `{{placeholders}}`: `t("history.viewAll", { count: 7 })` → "View all (7)" / "सभी देखें (7)".
- Missing translations fall back to English, then to the key itself, so the UI never shows blank text.
- **Numbers, currency, dates and tenures are locale-aware** (`useFormatters()`), and amounts always use Indian lakh/crore grouping.
- **Domain validation returns codes, not sentences.** `LoanValidator` reports `{ code: "tooLow", limit: 1000 }`; `useValidationMessage` turns that into "Loan amount must be at least ₹1,000." or "लोन राशि कम से कम ₹1,000 होनी चाहिए।". Business rules stay free of UI copy.
- The choice is saved to storage, `<html lang>` is kept in sync (for screen readers and fonts), and the first visit follows the browser's language.

**Adding a language** (for example Marathi)
1. Create `locales/mr.ts` typed as `TranslationDictionary`; the compiler lists every missing key.
2. Add `MR: "mr"` to `LOCALE`, plus entries in `INTL_LOCALE`, `LOCALE_SHORT_LABEL` and `LOCALE_NATIVE_NAME`.
3. Register it in `dictionaries.ts`. The switcher and the locale-parity tests pick it up automatically.

---

## Animations and interactivity

All animation is plain CSS plus two small hooks, with no animation library. Keyframes live in `shared/styles/animations.css`.

| Interaction | How it's built |
|---|---|
| Cards, chips and stat tiles enter one after another | `.animate-in` + a `--stagger` CSS variable set by `staggerStyle(index)` |
| Page transitions | `<Router>` keys its wrapper by path, so each navigation replays `.page`'s entrance |
| Headline numbers count up | `useAnimatedNumber` (requestAnimationFrame + ease-out-cubic); screen readers get only the final value |
| Donut segments draw themselves | `donut-draw` keyframes on `stroke-dasharray`, with the interest segment delayed |
| Hover a chart segment or legend item | Dims the other segment and shows the hovered share in the centre |
| Invalid fields shake on submit | `shakeKey` changes on each rejected submit, remounting the control so `.field__control--shake` replays |
| Sliding highlight in segmented controls | An indicator positioned with `--index` / `--count`, eased with a spring curve |
| History cards collapse when deleted | Exit animation plays first; the item is removed after `ANIMATION_MS.HISTORY_EXIT` |
| Toasts slide in and auto-dismiss | Progress bar shows the countdown; **hovering or focusing pauses it**; exit animation on dismiss |
| Confirmation dialog | Backdrop fades in, panel scales in; focus trapped; Escape or backdrop click cancels |
| Stale results | A pulsing badge when inputs no longer match the displayed result |
| Theme toggle | Icon spins in on change; colours transition smoothly |
| Primary button | A light sweep on hover; press feedback on click |

**Reduced motion.** When the OS asks for less motion, a global media query shortens every CSS animation to effectively zero, and the JavaScript-driven effects (count-up, exit delays) skip straight to the end. The test suite runs in this mode, so tests assert on final values rather than animation frames.

---

## Constants: where every value lives

There are no magic numbers or strings scattered through components. Each kind of value has one home:

| File | Contents |
|---|---|
| `features/loan-calculator/domain/constants/loan.constants.ts` | `LOAN_LIMITS` (min/max amount, rate, tenure), `CALCULATION_METHOD`, `PERCENT_DIVISOR` |
| `features/loan-calculator/presentation/constants/form.constants.ts` | `TENURE_UNIT`, `SLIDER_RANGE`, `LOAN_PRESETS`, method label/hint keys |
| `core/config/app.config.ts` | `MAX_HISTORY_ENTRIES` |
| `core/config/storage.config.ts` | `STORAGE_KEYS` (namespaced and versioned) |
| `core/router/routes.ts` | `ROUTES` |
| `core/i18n/i18n.constants.ts` | `LOCALE`, `SUPPORTED_LOCALES`, `INTL_LOCALE`, `CURRENCY_CODE` |
| `core/theme/theme.constants.ts` | `THEME`, `THEME_ATTRIBUTE` |
| `core/utils/time.ts` | `MONTHS_PER_YEAR` |
| `shared/constants/ui.constants.ts` | `ANIMATION_MS`, `TOAST_CONFIG`, `BREAKPOINT_PX`, `MEDIA_QUERY`, `KEYBOARD_KEY`, `MAX_STAGGER_INDEX` |
| `shared/styles/tokens.css` | Colours, radii, shadows, fonts and motion durations as CSS variables |

Hint text in the form is generated from `LOAN_LIMITS` ("Between ₹1,000 and ₹1,00,00,00,000"), so changing a limit updates validation, sliders, hints and messages together.

---

## Testing

**Stack:** [Vitest](https://vitest.dev) + [React Testing Library](https://testing-library.com/docs/react-testing-library/intro) on jsdom.
**Result:** 138 tests in 14 files, all passing. `npm run build` also type-checks the test files.

### Testing strategy

The suite follows the **testing pyramid**: many fast unit tests at the bottom where the logic lives, and a focused set of integration tests at the top that drive the real UI.

- **Unit tests** cover pure logic: domain rules, strategies, reducer, form helpers, formatters, router and storage. They need no browser and run in milliseconds.
- **Dependency injection makes tests honest.** Services receive fakes (a fake strategy, a deterministic id generator and clock, `MemoryStorage`) instead of patching globals.
- **Integration tests** render the whole `<App>` with in-memory storage and use it the way a person does: finding inputs by their **label**, buttons by their **accessible name**, and checking what appears on screen. Because queries use accessible names, these tests also confirm the UI is usable with a screen reader.
- **Labels come from the dictionary** (`en.form.amount.label`), so changing copy doesn't break tests, while a missing label does.
- **`src/test/setup.ts`** adds jest-dom matchers, stubs browser APIs jsdom lacks (`matchMedia`, `scrollTo`, `scrollIntoView`), enables reduced motion so animations resolve instantly, and resets the DOM, URL and storage after every test.

### What each test file covers

#### Core (platform services)

| File | Tests | What it proves |
|---|---|---|
| `core/__tests__/translate.test.ts` | 10 | `interpolate` fills `{{placeholders}}`, tolerates spaces, and leaves unknown placeholders visible. `resolveMessage` walks dot-paths and rejects branches. `translate` falls back from Hindi → English → the key, and interpolates in both languages. |
| `core/__tests__/locales.test.ts` | 6 | Runs for **every** supported locale: same keys as English, no empty strings, and identical `{{placeholders}}` per key (so a Hindi sentence can't silently drop the amount). |
| `core/__tests__/i18n.test.ts` | 7 | Initial-language choice (saved → browser → default). Currency formats as `₹10,00,000` in both languages, percent and number formatting, and tenure text ("2 yr 6 mo" / "2 वर्ष 6 माह"). |
| `core/__tests__/hashRouter.test.ts` | 10 | `normalizePath` handles 7 hash shapes (`""`, `#history`, trailing slashes, query strings). `navigate` updates the path and notifies subscribers synchronously, ignores same-path navigation, and stops notifying after unsubscribe. |
| `core/__tests__/storage.test.ts` | 3 | `MemoryStorage` round-trips values. `BrowserStorage` delegates to `localStorage`, and **never throws** when the browser blocks storage (quota exceeded, private mode). |

#### Shared

| File | Tests | What it proves |
|---|---|---|
| `shared/__tests__/amountInput.test.ts` | 12 | Lakh/crore grouping for 6 sizes of number; decimals kept exactly as typed (including a trailing `.`); leading zeros dropped; parsing strips `₹`, commas, spaces and letters and keeps only the first decimal point; format → parse round-trips. |

#### Loan-calculator feature

| File | Tests | What it proves |
|---|---|---|
| `LoanValidator.test.ts` | 12 | Valid input passes and **boundaries are inclusive**. `NaN`, `0`, negatives and `Infinity` → `REQUIRED`. Too low / too high report the violated **limit**. Tenure must be a whole number (checked before range). All failing fields are reported together. `validate()` throws a `ValidationError` carrying the field errors. |
| `strategies.test.ts` | 13 | **Reducing balance** matches the textbook EMI (₹1,00,000 at 12% for 12 months = ₹8,884.88), has one row per month ending at a zero balance, keeps totals consistent, repays exactly the principal, shifts payments from interest to principal over time, and handles **0% interest** without dividing by zero. **Flat rate** charges ₹12,000 on ₹1,00,000 at 12% for 1 year, keeps interest constant monthly, fully repays, and costs more than reducing balance. The **factory** returns the right class, lists methods and rejects unknown ones. |
| `EMICalculatorService.test.ts` | 6 | With real strategies: a full result for valid input, `ValidationError` for invalid input, a higher EMI for flat rate, and non-throwing `getErrors()`. **With injected fakes:** the service calls the resolver with the chosen method and returns the fake strategy's result, and **never reaches the strategy when validation fails**. |
| `calculatorForm.test.ts` | 13 | Years → months conversion (with rounding), months passed through unchanged, empty fields become `NaN` (never `0`). Unit switching converts values. Form ↔ request mapping, completeness checks, whole-year detection when reusing, request round-trips, every preset producing a valid form, request equality including method. `summarizeByYear` groups 12 months per year and gives a partial final year its own row. |
| `calculatorReducer.test.ts` | 8 | Field changes mark the right domain field as touched; method changes touch nothing; unit changes convert the tenure; replacing the form clears touched state; rejected submits touch all fields and bump the shake counter; calculations get incrementing ids; reset restores the initial state; and the reducer **never mutates** previous state. |

#### History feature

| File | Tests | What it proves |
|---|---|---|
| `history.test.ts` | 15 | **Repository:** empty start, newest-first ordering with a size cap, same-id saves replace instead of duplicating (makes Undo safe), remove and clear, and **corrupted JSON or malformed records are ignored** instead of crashing. **Service** (deterministic ids and clock): assigns id and timestamp, lists newest first, `restore()` brings back the original record, `clear()` empties. **Helpers:** runtime shape validation and two-way mapping. **Filter:** by method, by amounts typed with `₹`/commas/spaces, and by rate. |

#### App (composition and integration)

| File | Tests | What it proves |
|---|---|---|
| `container.test.ts` | 2 | The composition root wires calculator → history → storage end to end, and containers with their own storage are fully isolated. |
| `App.test.tsx` | 21 | The whole app, driven through the UI: **Calculator page** (empty state and disabled button, live amount grouping, live validation that blocks calculation, currency-formatted limits in messages, a full calculation showing ₹21,247.04 with chart, toast and history entry, the stale badge, presets, tenure unit conversion, yearly/monthly schedule with 60 monthly rows, delete + **Undo**). **Navigation** (nav links, `aria-current`, tab titles, form values surviving navigation, 404 page). **History page** (reuse loads the form and result, confirm dialog cancel/confirm, Escape closes the dialog, search filtering and its empty state). **Localization and theme** (switch to Hindi and persist it, start in the saved language, translated validation messages, dark mode applied and persisted). |

### Running tests

```bash
npm test                                   # everything, once
npm run test:watch                         # re-run on change
npx vitest run src/features/history        # one folder
npx vitest run -t "Undo"                   # tests whose name matches
npm run test:ui                            # interactive browser UI
```

---

## How EMI is calculated

**Reducing balance** (what banks use for home, car and personal loans):

```
EMI = P × r × (1 + r)ⁿ ÷ ((1 + r)ⁿ − 1)
```

- **P**: principal (amount borrowed)
- **r**: monthly interest rate = annual rate ÷ 12 ÷ 100
- **n**: tenure in months

Each month, interest is charged on the outstanding balance, so the interest share of the EMI falls and the principal share rises. The final instalment clears any rounding remainder so the balance ends at exactly ₹0. At 0% interest the EMI is simply P ÷ n.

**Flat rate**: interest = P × annual rate × years, charged on the original principal throughout; EMI = (P + interest) ÷ n. It's simpler to quote but more expensive at the same headline rate. For ₹10 lakh at 10% over 5 years: ₹2,74,822.71 interest (reducing) vs ₹5,00,000 (flat).

---

## Extending the app

**A new calculation method** (for example a step-up EMI)
1. Add `STEP_UP: "stepUp"` to `CALCULATION_METHOD`.
2. Write `StepUpStrategy implements ILoanCalculationStrategy`.
3. Register it in `CalculationStrategyFactory`.
4. Add `form.method.stepUp` / `stepUpHint` to the locale files and to `METHOD_LABEL_KEY` / `METHOD_HINT_KEY`.

The method selector and history filter pick it up automatically.

**Server-side history**
Write `ApiHistoryRepository implements IHistoryRepository` and use it in `container.ts`. Nothing else changes.

**A new page**
Add a path to `ROUTES`, a component in `pages/`, an entry in `APP_ROUTES` and `NAV_ITEMS`, and a `nav.*` translation.

---

## Tech stack

- React 19 and TypeScript 7 in strict mode (`erasableSyntaxOnly`, `verbatimModuleSyntax`, no unused code)
- Vite 8 for the dev server and builds
- Vitest, React Testing Library and jsdom for tests
- oxlint for linting (zero warnings)
- Plain CSS with design tokens: no UI framework, no animation library, no router library
