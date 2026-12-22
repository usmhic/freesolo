import { describe, expect, it } from "vitest";
import { formatDistance, formatDuration, modeLabel, TRAVEL_MODES } from "@/lib/routing";

describe("formatDistance", () => {
  it("rounds short distances to 10 m", () => {
    expect(formatDistance(0)).toBe("0 km");
    expect(formatDistance(-5)).toBe("0 km");
    expect(formatDistance(Number.NaN)).toBe("0 km");
    expect(formatDistance(347)).toBe("350 m");
  });

  it("shows kilometres with one decimal below 100 km", () => {
    expect(formatDistance(1000)).toBe("1 km");
    expect(formatDistance(12_345)).toBe("12.3 km");
  });

  it("rounds long distances to whole kilometres", () => {
    expect(formatDistance(1_234_567)).toBe("1,235 km");
  });
});

describe("formatDuration", () => {
  it("formats minutes, hours and days", () => {
    expect(formatDuration(0)).toBe("0 min");
    expect(formatDuration(59 * 60)).toBe("59 min");
    expect(formatDuration(60 * 60)).toBe("1 h");
    expect(formatDuration(95 * 60)).toBe("1 h 35 min");
    expect(formatDuration(24 * 3600)).toBe("1 d");
    expect(formatDuration(27 * 3600)).toBe("1 d 3 h");
  });
});

describe("modeLabel", () => {
  it("names every OpenRouteService profile and falls back to the id", () => {
    for (const mode of TRAVEL_MODES) expect(modeLabel(mode.id)).toBe(mode.label);
    expect(modeLabel("wheelchair")).toBe("wheelchair");
  });
});
