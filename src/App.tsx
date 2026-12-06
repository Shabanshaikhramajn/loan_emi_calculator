import { ServiceProvider } from "./presentation/context/ServiceProvider";
import { ThemeProvider } from "./presentation/context/ThemeProvider";
import { Header } from "./presentation/components/Header";
import { Footer } from "./presentation/components/Footer";
import { EMIForm } from "./presentation/components/EMIForm";
import { ResultsPanel } from "./presentation/components/ResultsPanel";
import { HistoryPanel } from "./presentation/components/HistoryPanel";
import { useEMICalculator } from "./presentation/hooks/useEMICalculator";
import { useHistory } from "./presentation/hooks/useHistory";
import type { HistoryRecord } from "./domain/entities/HistoryRecord";

function Calculator() {
  const history = useHistory();
  const calculator = useEMICalculator(history.refresh);

  const handleReuse = (record: HistoryRecord): void => {
    calculator.loadFromRecord(record);
  };

  return (
    <div className="app-shell">
      <Header />
      <main className="app-main">
        <div className="app-main__grid">
          <EMIForm
            form={calculator.form}
            errors={calculator.errors}
            touched={calculator.touched}
            isComplete={calculator.isComplete}
            onFieldChange={calculator.setField}
            onSubmit={() => calculator.calculate()}
            onReset={calculator.reset}
          />
          <ResultsPanel result={calculator.result} principal={Number(calculator.form.principal) || 0} />
        </div>
        <HistoryPanel history={history.history} onReuse={handleReuse} onRemove={history.remove} onClear={history.clear} />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ServiceProvider>
        <Calculator />
      </ServiceProvider>
    </ThemeProvider>
  );
}
