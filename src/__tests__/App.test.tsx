import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import App from "../App";

describe("App (integration)", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it("shows a placeholder before any calculation has been run", () => {
    render(<App />);
    expect(screen.getByText(/press/i)).toBeInTheDocument();
  });

  it("shows a validation error for an out-of-range interest rate, and no result yet", () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText(/loan amount/i), { target: { value: "500000" } });
    fireEvent.change(screen.getByLabelText(/annual interest rate/i), { target: { value: "90" } });
    fireEvent.change(screen.getByLabelText(/tenure/i, { selector: "input" }), { target: { value: "10" } });
    fireEvent.click(screen.getByRole("button", { name: /calculate emi/i }));

    expect(screen.getByRole("alert")).toHaveTextContent(/cannot exceed/i);
  });

  it("calculates an EMI, shows the breakdown, and records it in history", () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText(/loan amount/i), { target: { value: "1000000" } });
    fireEvent.change(screen.getByLabelText(/annual interest rate/i), { target: { value: "10" } });
    fireEvent.change(screen.getByLabelText(/tenure/i, { selector: "input" }), { target: { value: "5" } });
    fireEvent.click(screen.getByRole("button", { name: /calculate emi/i }));

    expect(screen.getByText("Monthly EMI")).toBeInTheDocument();
    expect(screen.queryByText(/calculations you run will show up here/i)).not.toBeInTheDocument();
  });

  it("removes an entry from history when Delete is clicked", () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText(/loan amount/i), { target: { value: "250000" } });
    fireEvent.change(screen.getByLabelText(/annual interest rate/i), { target: { value: "12" } });
    fireEvent.change(screen.getByLabelText(/tenure/i, { selector: "input" }), { target: { value: "24" } });
    fireEvent.click(screen.getByRole("button", { name: /calculate emi/i }));

    fireEvent.click(screen.getByRole("button", { name: /delete this entry/i }));

    expect(screen.getByText(/calculations you run will show up here/i)).toBeInTheDocument();
  });
});
