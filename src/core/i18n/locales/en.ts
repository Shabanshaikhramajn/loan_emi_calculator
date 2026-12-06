/**
 * English translations (default locale).
 *
 * This file is the source of truth for the translation *shape*: the
 * `TranslationKey` type is derived from it, and every other locale must
 * provide exactly the same keys — enforced by the compiler (`hi` is typed as
 * `TranslationDictionary`) and by the locale-parity unit test.
 *
 * Placeholders use `{{name}}` syntax and are filled in by `t(key, params)`.
 */
export const en = {
  app: {
    name: "Loan EMI Calculator",
    tagline: "Plan your EMI, see the full breakdown, and keep a history of every estimate.",
    footer: "Actual calculation may vary subject to terms.",
    skipToContent: "Skip to main content",
  },
  nav: {
    label: "Main navigation",
    calculator: "Calculator",
    history: "History",
  },
  theme: {
    toLight: "Switch to light theme",
    toDark: "Switch to dark theme",
  },
  language: {
    label: "Language",
  },
  form: {
    title: "Loan details",
    presetsLabel: "Quick start",
    amount: {
      label: "Loan amount",
      placeholder: "e.g. 25,00,000",
      hint: "Between {{min}} and {{max}}",
      slider: "Adjust loan amount",
    },
    rate: {
      label: "Annual interest rate",
      placeholder: "e.g. 8.5",
      hint: "Between {{min}}% and {{max}}%",
      slider: "Adjust interest rate",
    },
    tenure: {
      label: "Tenure",
      placeholderYears: "e.g. 20",
      placeholderMonths: "e.g. 240",
      hint: "Up to {{years}} years ({{months}} months)",
      unitLabel: "Tenure unit",
      years: "Years",
      months: "Months",
      slider: "Adjust tenure",
    },
    method: {
      label: "Calculation method",
      reducing: "Reducing balance",
      flat: "Flat rate",
      reducingHint: "Interest is charged on the outstanding balance — the standard for home, car and personal loans.",
      flatHint: "Interest is charged on the full original amount for the whole tenure — simpler, but costlier.",
    },
    calculate: "Calculate EMI",
    reset: "Reset",
  },
  presets: {
    home: "Home loan",
    car: "Car loan",
    personal: "Personal loan",
    education: "Education loan",
  },
  validation: {
    principal: {
      required: "Enter a valid loan amount.",
      notInteger: "Loan amount must be a whole number.",
      tooLow: "Loan amount must be at least {{limit}}.",
      tooHigh: "Loan amount cannot exceed {{limit}}.",
    },
    annualInterestRate: {
      required: "Enter a valid interest rate.",
      notInteger: "Interest rate must be a whole number.",
      tooLow: "Interest rate must be at least {{limit}}%.",
      tooHigh: "Interest rate cannot exceed {{limit}}%.",
    },
    tenureMonths: {
      required: "Enter a valid tenure.",
      notInteger: "Tenure must be a whole number of months.",
      tooLow: "Tenure must be at least {{limit}} month.",
      tooHigh: "Tenure cannot exceed {{limit}} months.",
    },
  },
  results: {
    title: "Your EMI breakdown",
    stale: "Inputs changed — recalculate",
    emptyTitle: "No calculation yet",
    emptyBody: "Fill in the loan details and press “Calculate EMI” to see your monthly instalment, total interest and repayment schedule.",
    monthlyEmi: "Monthly EMI",
    totalInterest: "Total interest",
    totalPayment: "Total payment",
    principal: "Principal",
    methodUsed: "Method: {{method}}",
  },
  chart: {
    label: "Principal is {{principal}}% and interest is {{interest}}% of the total payment",
    principal: "Principal",
    interest: "Interest",
    ofTotal: "of total",
  },
  schedule: {
    title: "Repayment schedule",
    viewLabel: "Schedule view",
    yearly: "Yearly",
    monthly: "Monthly",
    year: "Year",
    month: "Month",
    yearValue: "Year {{year}}",
    principalPaid: "Principal paid",
    interestPaid: "Interest paid",
    closingBalance: "Closing balance",
    split: "Split",
    principal: "Principal",
    interest: "Interest",
    balance: "Balance",
  },
  history: {
    title: "History",
    viewAll: "View all ({{count}})",
    empty: "Calculations you run will show up here so you can revisit or reuse them.",
    emptyFiltered: "No calculations match your search.",
    reuse: "Reuse",
    delete: "Delete",
    reuseLabel: "Load calculation of {{amount}} into the calculator",
    deleteLabel: "Delete calculation of {{amount}}",
    perMonth: "{{amount}}/month",
    plusInterest: "+{{amount}} interest",
    clearAll: "Clear all",
    searchLabel: "Search history",
    searchPlaceholder: "Search by amount, rate or EMI…",
    filterLabel: "Filter by method",
    filterAll: "All",
    count: "{{count}} saved",
  },
  tenure: {
    years: "{{count}} yr",
    months: "{{count}} mo",
    yearsMonths: "{{years}} yr {{months}} mo",
  },
  dialog: {
    clearTitle: "Clear all history?",
    clearMessage: "This will permanently remove {{count}} saved calculations. This can't be undone.",
    confirmClear: "Yes, clear all",
    cancel: "Cancel",
  },
  toast: {
    region: "Notifications",
    saved: "Calculation saved to history",
    deleted: "Calculation deleted",
    restored: "Calculation restored",
    cleared: "History cleared",
    loaded: "Loaded into the calculator",
    presetApplied: "{{preset}} preset applied",
    undo: "Undo",
    dismiss: "Dismiss notification",
  },
  notFound: {
    title: "Page not found",
    body: "The page you are looking for doesn't exist.",
    back: "Back to calculator",
  },
} as const;
