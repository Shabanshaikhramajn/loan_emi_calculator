# Loan EMI Calculator

A loan EMI (Equated Monthly Installment) calculator built as a React + TypeScript
single-page app. Enter a loan amount, interest rate and tenure, and get the
monthly EMI, total interest payable, total payment, a principal/interest
breakdown chart, and a full repayment (amortization) schedule — with every
calculation saved to a local history you can revisit, reuse or delete.

Everything runs client-side: no backend, no network calls, no data leaves
the browser. History is kept in `localStorage`.

## Features

- **Two calculation methods** — reducing balance (standard bank EMI) and
  flat rate, selectable per calculation.
- **Live input validation** — amount, rate and tenure are validated as you
  type, with clear per-field error messages and sensible min/max limits.
- **Full results breakdown** — monthly EMI, total interest, total payment,
  principal, a donut chart of principal vs. interest, and a repayment
  schedule you can view as a yearly summary or a full month-by-month table.
- **Calculation history** — every successful calculation is saved; you can
  reuse one to reload it into the form, delete a single entry, or clear
  all history.
- **Light/dark theme**, responsive layout (desktop, tablet, mobile).
- **35 automated tests** covering validation, both calculation strategies,
  the service layer, history persistence, and the UI end-to-end.

## Getting started

Requires Node.js 18+.

```bash
npm install
npm run dev       # start the dev server (http://localhost:5173)
npm run build     # type-check and produce a production build in dist/
npm run preview   # serve the production build locally
npm run test      # run the test suite once
npm run test:watch
npm run lint
```

## Architecture

The app is organized into four layers, each with a single, clear
responsibility and a one-way dependency rule: **presentation depends on
application, application depends on domain, infrastructure implements
domain's interfaces** — nothing ever depends "inward to outward".

```
src/
├── domain/              # Pure business rules. No React, no storage, no framework.
│   ├── entities/        # Loan, EMIResult, HistoryRecord
│   ├── interfaces/      # ILoanCalculationStrategy, IHistoryRepository
│   ├── services/        # LoanValidator
│   ├── errors/           # ValidationError
│   └── constants.ts      # Business limits (min/max amount, rate, tenure)
│
├── application/         # Use cases that orchestrate the domain.
│   ├── strategies/      # ReducingBalanceStrategy, FlatRateStrategy
│   ├── factories/       # CalculationStrategyFactory
│   ├── services/        # EMICalculatorService (facade), HistoryService
│   └── utils/           # money.ts (rounding helper)
│
├── infrastructure/      # Concrete, swappable adapters.
│   ├── repositories/    # LocalStorageHistoryRepository
│   └── config/          # Storage keys
│
├── presentation/        # React: the only layer that knows about the DOM.
│   ├── context/         # ServiceProvider (DI container), ThemeProvider
│   ├── hooks/           # useEMICalculator, useHistory, useServices, useTheme
│   ├── components/      # EMIForm, ResultsPanel, BreakdownChart, HistoryPanel, ...
│   ├── styles/          # CSS variables + responsive layout
│   └── utils/           # formatting, schedule summarization
│
├── __tests__/           # Unit + integration tests (Vitest + Testing Library)
├── App.tsx
└── main.tsx
```

### SOLID, in practice

- **Single Responsibility** — `LoanValidator` only validates, each
  `*Strategy` only computes, `LocalStorageHistoryRepository` only persists,
  `HistoryService`/`EMICalculatorService` only orchestrate. Components are
  presentational; hooks own state and side effects.
- **Open/Closed** — adding a new calculation method (e.g. a step-up EMI)
  means writing one new class that implements `ILoanCalculationStrategy`
  and registering it in `CalculationStrategyFactory`. Nothing existing
  changes.
- **Liskov Substitution** — `ReducingBalanceStrategy` and `FlatRateStrategy`
  are fully interchangeable wherever `ILoanCalculationStrategy` is expected;
  the factory, the service and the UI never care which one they got.
- **Interface Segregation** — `IHistoryRepository` and
  `ILoanCalculationStrategy` each expose only the handful of methods their
  consumers actually need — no fat, do-everything interfaces.
- **Dependency Inversion** — `EMICalculatorService` and `HistoryService`
  depend on abstractions (`LoanValidator`'s contract, `IHistoryRepository`),
  never on concrete storage. `ServiceProvider` is the single composition
  root that wires the concrete `LocalStorageHistoryRepository` in — swap it
  for an IndexedDB- or API-backed repository there and nothing else in the
  app changes.

### Design patterns used

| Pattern    | Where                                                     | Why |
|------------|------------------------------------------------------------|-----|
| Strategy   | `ILoanCalculationStrategy` + `ReducingBalanceStrategy` / `FlatRateStrategy` | Swap the amortization algorithm without touching callers |
| Factory    | `CalculationStrategyFactory`                               | Centralizes "method name → strategy instance", so adding a method is additive |
| Repository | `IHistoryRepository` + `LocalStorageHistoryRepository`      | Decouples "what history is" from "where it's stored" |
| Facade     | `EMICalculatorService`                                      | One entry point that hides validation + strategy selection + calculation from the UI |
| DI / Composition root | `ServiceProvider` (React Context)                | Builds and injects every service once, so components never `new` their own dependencies |

### Why reducing balance EMIs are calculated the way they are

`ReducingBalanceStrategy` uses the standard formula banks use:

```
EMI = P × r × (1 + r)ⁿ / ((1 + r)ⁿ − 1)
```

where `P` is the principal, `r` is the monthly interest rate
(annual rate ÷ 12 ÷ 100), and `n` is the tenure in months. Interest each
month is charged on the outstanding balance, so the interest portion of
the EMI shrinks and the principal portion grows over the schedule.
`FlatRateStrategy` instead charges interest on the original principal for
the whole tenure — simpler, but costlier for the borrower at the same
quoted rate, which the app surfaces directly (switch methods on the same
numbers to see the difference).

## Tech stack

- React 19 + TypeScript (strict mode, including `erasableSyntaxOnly` and
  `verbatimModuleSyntax`)
- Vite 8 (build tool and dev server)
- Vitest + React Testing Library (unit + integration tests)
- oxlint (fast Rust-based linting, zero warnings)
- Plain CSS with design tokens (no UI framework) for a small bundle and a
  fully custom, responsive look

## Project status

Builds clean (`npm run build`), lints clean (`npm run lint`), and all 35
tests pass (`npm run test`). No external API keys or backend are required.
