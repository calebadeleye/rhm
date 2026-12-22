import { describe, expect, it } from "vitest";
import { getProgrammeBySlug, LEGACY_PROGRAMME_REDIRECTS, programmes } from "@/data/programmes";
import { summariseProgrammeTimes } from "@/lib/schedule";

function summary(slug: string): string[] {
  const programme = getProgrammeBySlug(slug);
  if (!programme) throw new Error(`missing programme ${slug}`);
  return summariseProgrammeTimes(programme);
}

describe("summariseProgrammeTimes", () => {
  it("groups a twice-daily programme into one line", () => {
    expect(summary("worship-and-reflection")).toEqual(["Daily 6 AM – 7 AM & 1 PM – 2 PM"]);
  });

  it("shows a once-daily programme with a single time", () => {
    expect(summary("morning-devotion")).toEqual(["Daily 5 AM – 6 AM"]);
    expect(summary("faith-hour")).toEqual(["Daily 6 PM – 8 PM"]);
  });

  it("handles Sunday-only programmes", () => {
    expect(summary("sunday-service")).toEqual(["Sundays 10 AM – 12 PM & 4 PM – 6 PM"]);
  });

  it("splits days with different hours", () => {
    expect(summary("afternoon-gospel-mix")).toEqual([
      "Weekdays 2 PM – 6 PM",
      "Saturdays 2 PM – 3 PM & 4 PM – 6 PM",
      "Sundays 3 PM – 4 PM",
    ]);
    expect(summary("gospel-radio-favorites")).toEqual(["Saturdays 3 PM – 4 PM", "Sundays 2 PM – 3 PM"]);
    expect(summary("morning-praise")).toEqual(["Mon–Sat 7 AM – 12 PM", "Sundays 7 AM – 10 AM"]);
  });

  it("shows midnight as 12 AM", () => {
    const [base] = programmes;
    const lateShow = { ...base, schedule: [{ ...base.schedule[0], startTime: "22:00", endTime: "00:00" }] };
    expect(summariseProgrammeTimes(lateShow)[0]).toContain("10 PM – 12 AM");
  });
});

describe("programme catalogue", () => {
  it("never puts two programmes in the same half hour", () => {
    const toMinutes = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3));
    const counts = new Map<string, number>();
    for (const programme of programmes) {
      for (const slot of programme.schedule) {
        const start = toMinutes(slot.startTime);
        const end = slot.endTime === "00:00" ? 1440 : toMinutes(slot.endTime);
        for (let m = start; m < end; m += 30) {
          const key = `${slot.day}-${m}`;
          counts.set(key, (counts.get(key) ?? 0) + 1);
        }
      }
    }
    expect([...counts.values()].every((n) => n === 1)).toBe(true);
  });

  it("never redirects a retired slug to a programme that doesn't exist", () => {
    for (const target of Object.values(LEGACY_PROGRAMME_REDIRECTS)) {
      const slug = target.match(/^\/programmes\/(.+)$/)?.[1];
      if (slug) expect(getProgrammeBySlug(slug)).toBeDefined();
    }
  });
});
