import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  return (
    <header className="app-header">
      <div className="app-header__title">
        <span className="app-header__badge" aria-hidden="true">
          ₹
        </span>
        <div>
          <h1>Loan EMI Calculator</h1>
          <p className="app-header__subtitle">Plan your EMI, see the full breakdown, keep a history of every estimate.</p>
        </div>
      </div>
      <ThemeToggle />
    </header>
  );
}
