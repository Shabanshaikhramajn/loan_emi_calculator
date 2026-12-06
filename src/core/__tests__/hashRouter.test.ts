import { describe, expect, it, vi } from "vitest";
import { getCurrentPath, navigate, normalizePath, subscribe } from "@/core/router/hashRouter";

describe("normalizePath", () => {
  it.each([
    ["", "/"],
    ["#", "/"],
    ["#/", "/"],
    ["#history", "/history"],
    ["#/history", "/history"],
    ["#/history/", "/history"],
    ["#/history?tab=methods", "/history"],
  ])("normalizes %j to %j", (input, expected) => {
    expect(normalizePath(input)).toBe(expected);
  });
});

describe("navigate / subscribe", () => {
  it("updates the current path and notifies subscribers synchronously", () => {
    const listener = vi.fn();
    const unsubscribe = subscribe(listener);

    navigate("/history");

    expect(getCurrentPath()).toBe("/history");
    expect(listener).toHaveBeenCalled();
    unsubscribe();
  });

  it("does nothing when navigating to the current path", () => {
    navigate("/history");
    const listener = vi.fn();
    const unsubscribe = subscribe(listener);

    navigate("/history");

    expect(listener).not.toHaveBeenCalled();
    unsubscribe();
  });

  it("stops notifying after unsubscribe", () => {
    const listener = vi.fn();
    const unsubscribe = subscribe(listener);
    unsubscribe();

    navigate("/somewhere-else");

    expect(listener).not.toHaveBeenCalled();
  });
});
