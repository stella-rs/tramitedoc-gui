import { describe, expect, it } from "vitest";
import { daysLeft, parseSubjects } from "./subjects";

describe("parseSubjects", () => {
  it("splits by line or comma, trims and dedupes", () =>
    expect(parseSubjects(" 1234 ,5678\n\n1234\n ")).toEqual(["1234", "5678"]));
  it("empty text is no users", () => expect(parseSubjects("  ")).toEqual([]));
});

describe("daysLeft", () => {
  const now = Date.parse("2026-11-10T00:00:00Z");
  it("counts whole days", () => expect(daysLeft("2026-11-20T12:00:00Z", now)).toBe(10));
  it("is negative when expired", () => expect(daysLeft("2026-11-01T00:00:00Z", now)).toBeLessThan(0));
});
