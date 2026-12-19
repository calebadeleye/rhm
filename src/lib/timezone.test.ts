import { describe, expect, it } from "vitest";
import { formatClock, formatVisitorRange, sameWallClock, timeZoneAbbreviation } from "@/lib/timezone";

// 20:00–22:00 in Lagos (WAT, UTC+1) on Saturday 2026-12-19.
const START = new Date("2026-12-19T19:00:00Z");
const END = new Date("2026-12-19T21:00:00Z");

describe("visitor-time helpers", () => {
  it("formats clock times without :00", () => {
    expect(formatClock(START, "Africa/Lagos")).toBe("8 PM");
    expect(formatClock(new Date("2026-12-19T19:30:00Z"), "Africa/Lagos")).toBe("8:30 PM");
  });

  it("labels Lagos as WAT", () => {
    expect(timeZoneAbbreviation(START, "Africa/Lagos")).toBe("WAT");
  });

  it("returns null for visitors on station time", () => {
    expect(sameWallClock(START, "Africa/Lagos", "Africa/Lagos")).toBe(true);
    // Same UTC+1 offset in winter: no second label needed.
    expect(formatVisitorRange(START, END, "Africa/Lagos", "Africa/Douala")).toBeNull();
  });

  it("converts to Eastern time for North American visitors", () => {
    expect(formatVisitorRange(START, END, "Africa/Lagos", "America/New_York")).toBe("2 PM – 4 PM EST");
  });

  it("shows the weekday when the visitor's day differs", () => {
    // 00:00–02:00 Sunday in Lagos is Saturday evening in Toronto.
    const start = new Date("2026-12-19T23:00:00Z");
    const end = new Date("2026-12-20T01:00:00Z");
    expect(formatVisitorRange(start, end, "Africa/Lagos", "America/Toronto")).toBe("Sat 6 PM – 8 PM EST");
  });
});
