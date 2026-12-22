import { describe, expect, it } from "vitest";
import { coverGradient, money, parseDate, parseList, parseRoute, tripDays, whenLabel } from "@/lib/listings";

describe("parseDate", () => {
  it("reads both host date formats as UTC dates", () => {
    expect(parseDate("05/11/2026")?.toISOString()).toBe("2026-11-05T00:00:00.000Z");
    expect(parseDate("2026-11-05")?.toISOString()).toBe("2026-11-05T00:00:00.000Z");
    expect(parseDate("2026-11-05T10:00:00Z")?.toISOString()).toBe("2026-11-05T00:00:00.000Z");
  });

  it("returns null for empty or unreadable values", () => {
    expect(parseDate(null)).toBeNull();
    expect(parseDate("")).toBeNull();
    expect(parseDate("next Tuesday")).toBeNull();
  });
});

describe("tripDays", () => {
  it("counts both the first and the last day", () => {
    expect(tripDays({ date: "2026-11-10", endDate: "2026-11-14" })).toBe(5);
    expect(tripDays({ date: "2026-11-10", endDate: "2026-11-10" })).toBe(1);
  });

  it("is null when the end is missing or before the start", () => {
    expect(tripDays({ date: "2026-11-10", endDate: null })).toBeNull();
    expect(tripDays({ date: "2026-11-10", endDate: "2026-11-01" })).toBeNull();
  });
});

describe("whenLabel", () => {
  it("joins the days of a trip in one month", () => {
    expect(whenLabel({ kind: "trip", date: "2026-11-10", endDate: "2026-11-14", time: "" })).toBe("10 – 14 Nov");
  });

  it("names both months of a trip that crosses months", () => {
    expect(whenLabel({ kind: "trip", date: "2026-11-28", endDate: "2026-12-02", time: "" })).toBe("28 Nov – 2 Dec");
  });

  it("shows the time of an experience", () => {
    expect(whenLabel({ kind: "experience", date: "2026-11-01", endDate: null, time: "10:00" })).toBe("1 Nov · 10:00");
  });

  it("keeps unreadable dates as written", () => {
    expect(whenLabel({ kind: "experience", date: "Every Sunday", endDate: null, time: "09:00" })).toBe("Every Sunday · 09:00");
  });
});

describe("money", () => {
  it("formats whole and fractional amounts, defaulting to euros", () => {
    expect(money(40, "EUR")).toBe("€40");
    expect(money(12.5, null)).toBe("€12.50");
  });

  it("falls back to plain text for an unknown currency code", () => {
    expect(money(10, "not-a-currency")).toBe("10 not-a-currency");
  });
});

describe("JSON fields", () => {
  it("parses lists and ignores anything that is not an array", () => {
    expect(parseList('["a","b"]')).toEqual(["a", "b"]);
    expect(parseList('{"a":1}')).toEqual([]);
    expect(parseList("not json")).toEqual([]);
    expect(parseList(undefined)).toEqual([]);
  });

  it("accepts a route only with coordinates and at least two stops", () => {
    const stop = { name: "A", lat: 0, lng: 0 };
    const route = { coordinates: [[0, 0]], stops: [stop, stop], mode: "foot-walking" };
    expect(parseRoute(JSON.stringify(route))).toEqual(route);
    expect(parseRoute(JSON.stringify({ ...route, stops: [stop] }))).toBeNull();
    expect(parseRoute("{")).toBeNull();
  });
});

describe("coverGradient", () => {
  it("picks the same gradient for the same id", () => {
    expect(coverGradient("trip-1")).toBe(coverGradient("trip-1"));
    expect(coverGradient("trip-1")).toMatch(/^linear-gradient\(135deg, #[0-9A-F]{6} 0%, #[0-9A-F]{6} 100%\)$/);
  });
});
