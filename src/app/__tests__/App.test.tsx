import { describe, expect, it } from "vitest";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { STORAGE_KEYS } from "@/core/config/storage.config";
import { en } from "@/core/i18n/locales/en";
import { hi } from "@/core/i18n/locales/hi";
import { navigate } from "@/core/router/hashRouter";
import { MemoryStorage } from "@/core/storage/MemoryStorage";
import { App } from "../App";
import { createContainer } from "../container";

/**
 * Integration tests: the real App (all providers, features and pages) with
 * in-memory storage. Elements are found by role and by the visible English
 * text from the dictionary — the same way a user (or screen reader) finds them.
 */

function renderApp(storage = new MemoryStorage()) {
  render(<App container={createContainer({ storage })} />);
  return { storage };
}

function fillForm(values: { amount: string; rate: string; tenure: string }) {
  fireEvent.change(screen.getByLabelText(en.form.amount.label), { target: { value: values.amount } });
  fireEvent.change(screen.getByLabelText(en.form.rate.label), { target: { value: values.rate } });
  fireEvent.change(screen.getByLabelText(en.form.tenure.label), { target: { value: values.tenure } });
}

function calculate(values = { amount: "1000000", rate: "10", tenure: "5" }) {
  fillForm(values);
  fireEvent.click(screen.getByRole("button", { name: en.form.calculate }));
}

describe("Calculator page", () => {
  it("starts with an empty results state and a disabled Calculate button", () => {
    renderApp();
    expect(screen.getByText(en.results.emptyTitle)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: en.form.calculate })).toBeDisabled();
  });

  it("shows the loan amount with Indian digit grouping while typing", () => {
    renderApp();
    const amount = screen.getByLabelText(en.form.amount.label);
    fireEvent.change(amount, { target: { value: "1000000" } });
    expect(amount).toHaveValue("10,00,000");
  });

  it("validates live and blocks calculation for out-of-range input", () => {
    renderApp();
    fillForm({ amount: "500000", rate: "90", tenure: "10" });

    expect(screen.getByText("Interest rate cannot exceed 50%.")).toBeInTheDocument();
    expect(screen.getByLabelText(en.form.rate.label)).toHaveAttribute("aria-invalid", "true");

    fireEvent.click(screen.getByRole("button", { name: en.form.calculate }));
    expect(screen.getByText(en.results.emptyTitle)).toBeInTheDocument();
  });

  it("formats the amount limit as currency inside the error message", () => {
    renderApp();
    fireEvent.change(screen.getByLabelText(en.form.amount.label), { target: { value: "500" } });
    expect(screen.getByText("Loan amount must be at least ₹1,000.")).toBeInTheDocument();
  });

  it("calculates the EMI, shows the breakdown, saves it to history and confirms with a toast", () => {
    renderApp();
    calculate();

    // ₹10,00,000 at 10% for 5 years → EMI ₹21,247.04
    expect(screen.getByText(en.results.monthlyEmi)).toBeInTheDocument();
    expect(screen.getAllByText("₹21,247.04").length).toBeGreaterThan(0);
    expect(screen.getByRole("img", { name: /Principal is \d+% and interest is \d+%/ })).toBeInTheDocument();
    expect(screen.getByText(en.toast.saved)).toBeInTheDocument();
    expect(screen.queryByText(en.history.empty)).not.toBeInTheDocument();
  });

  it("flags results as stale when the inputs change after calculating", () => {
    renderApp();
    calculate();
    expect(screen.queryByText(en.results.stale)).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(en.form.rate.label), { target: { value: "11" } });
    expect(screen.getByText(en.results.stale)).toBeInTheDocument();
  });

  it("fills the form from a preset chip", () => {
    renderApp();
    fireEvent.click(screen.getByRole("button", { name: new RegExp(en.presets.home) }));

    expect(screen.getByLabelText(en.form.amount.label)).toHaveValue("50,00,000");
    expect(screen.getByLabelText(en.form.rate.label)).toHaveValue(8.5);
    expect(screen.getByText(`${en.presets.home} preset applied`)).toBeInTheDocument();
  });

  it("converts the tenure when switching from years to months", () => {
    renderApp();
    fireEvent.change(screen.getByLabelText(en.form.tenure.label), { target: { value: "3" } });
    fireEvent.click(screen.getByRole("radio", { name: en.form.tenure.months }));
    expect(screen.getByLabelText(en.form.tenure.label)).toHaveValue(36);
  });

  it("switches the schedule between yearly and monthly views", () => {
    renderApp();
    calculate();
    expect(screen.getByText("Year 5")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: en.schedule.monthly }));
    const table = screen.getByRole("table");
    expect(within(table).getAllByRole("row")).toHaveLength(61); // header + 60 months
  });

  it("deletes a history entry and restores it with Undo", async () => {
    renderApp();
    calculate();
    fireEvent.click(screen.getByRole("link", { name: en.nav.history }));

    fireEvent.click(screen.getByRole("button", { name: "Delete calculation of ₹10,00,000" }));
    expect(await screen.findByText(en.history.empty)).toBeInTheDocument();
    expect(screen.getByText(en.toast.deleted)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: en.toast.undo }));
    expect(screen.queryByText(en.history.empty)).not.toBeInTheDocument();
    expect(screen.getByText(en.toast.restored)).toBeInTheDocument();
  });
});

describe("Navigation", () => {
  it("moves between pages from the nav bar and updates the tab title", () => {
    renderApp();
    fireEvent.click(screen.getByRole("link", { name: en.nav.history }));

    expect(window.location.hash).toBe("#/history");
    expect(screen.getByRole("heading", { name: en.history.title })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: en.nav.history })).toHaveAttribute("aria-current", "page");
    expect(document.title).toBe(`${en.nav.history} · ${en.app.name}`);
  });

  it("keeps form values when leaving and returning to the calculator", () => {
    renderApp();
    fireEvent.change(screen.getByLabelText(en.form.amount.label), { target: { value: "250000" } });

    fireEvent.click(screen.getByRole("link", { name: en.nav.history }));
    fireEvent.click(screen.getByRole("link", { name: en.nav.calculator }));

    expect(screen.getByLabelText(en.form.amount.label)).toHaveValue("2,50,000");
  });

  it("renders the 404 page for an unknown route", () => {
    renderApp();
    act(() => navigate("/does-not-exist"));
    expect(screen.getByText(en.notFound.title)).toBeInTheDocument();
  });

});

describe("History page", () => {
  it("reuses a saved calculation: loads it into the calculator and shows the result", () => {
    renderApp();
    calculate();
    fireEvent.click(screen.getByRole("button", { name: en.form.reset }));
    fireEvent.click(screen.getByRole("link", { name: en.nav.history }));

    fireEvent.click(screen.getByRole("button", { name: "Load calculation of ₹10,00,000 into the calculator" }));

    expect(window.location.hash).toBe("#/");
    expect(screen.getByLabelText(en.form.amount.label)).toHaveValue("10,00,000");
    expect(screen.getByText(en.results.monthlyEmi)).toBeInTheDocument();
    expect(screen.getByText(en.toast.loaded)).toBeInTheDocument();
  });

  it("asks for confirmation before clearing everything", () => {
    renderApp();
    calculate();
    fireEvent.click(screen.getByRole("link", { name: en.nav.history }));

    fireEvent.click(screen.getByRole("button", { name: en.history.clearAll }));
    const dialog = screen.getByRole("alertdialog", { name: en.dialog.clearTitle });
    fireEvent.click(within(dialog).getByRole("button", { name: en.dialog.cancel }));
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(screen.queryByText(en.history.empty)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: en.history.clearAll }));
    fireEvent.click(screen.getByRole("button", { name: en.dialog.confirmClear }));
    expect(screen.getByText(en.history.empty)).toBeInTheDocument();
    expect(screen.getByText(en.toast.cleared)).toBeInTheDocument();
  });

  it("closes the confirmation dialog with Escape", () => {
    renderApp();
    calculate();
    fireEvent.click(screen.getByRole("link", { name: en.nav.history }));
    fireEvent.click(screen.getByRole("button", { name: en.history.clearAll }));

    fireEvent.keyDown(screen.getByRole("alertdialog"), { key: "Escape" });
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it("filters entries by search text", () => {
    renderApp();
    calculate({ amount: "1000000", rate: "10", tenure: "5" });
    calculate({ amount: "300000", rate: "12", tenure: "3" });
    fireEvent.click(screen.getByRole("link", { name: en.nav.history }));

    fireEvent.change(screen.getByLabelText(en.history.searchLabel), { target: { value: "3,00,000" } });
    expect(screen.getByRole("button", { name: "Delete calculation of ₹3,00,000" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete calculation of ₹10,00,000" })).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(en.history.searchLabel), { target: { value: "99999999" } });
    expect(screen.getByText(en.history.emptyFiltered)).toBeInTheDocument();
  });
});

describe("Localization and theme", () => {
  it("switches the whole UI to Hindi and remembers the choice", () => {
    const { storage } = renderApp();
    fireEvent.click(screen.getByRole("radio", { name: "हिन्दी" }));

    expect(screen.getByRole("heading", { name: hi.form.title })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: hi.form.calculate })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe("hi");
    expect(storage.get(STORAGE_KEYS.LOCALE)).toBe("hi");
  });

  it("starts in the saved language on the next visit", () => {
    const storage = new MemoryStorage();
    storage.set(STORAGE_KEYS.LOCALE, "hi");
    renderApp(storage);
    expect(screen.getByRole("link", { name: hi.nav.history })).toBeInTheDocument();
  });

  it("translates validation messages too", () => {
    const storage = new MemoryStorage();
    storage.set(STORAGE_KEYS.LOCALE, "hi");
    renderApp(storage);

    fireEvent.change(screen.getByLabelText(hi.form.rate.label), { target: { value: "90" } });
    expect(screen.getByText("ब्याज दर 50% से अधिक नहीं हो सकती।")).toBeInTheDocument();
  });

  it("toggles dark mode on the root element and persists it", async () => {
    const { storage } = renderApp();
    fireEvent.click(screen.getByRole("button", { name: en.theme.toDark }));

    await waitFor(() => expect(document.documentElement).toHaveAttribute("data-theme", "dark"));
    expect(storage.get(STORAGE_KEYS.THEME)).toBe("dark");
  });
});
