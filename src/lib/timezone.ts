/** Shared timezone-conversion primitives used by both the curated content
 * schedule (lib/schedule.ts) and the live AzuraCast-playlist schedule
 * (lib/liveSchedule.ts). No date library needed — just the Intl API. */

export interface StationDateInfo {
  year: number;
  month: number;
  day: number;
  /** 0 (Sunday) – 6 (Saturday), matching JS Date.getDay() and AzuraCast's
   * schedule_items[].days convention. */
  weekdayIndex: number;
}

/** (year, month, day, weekdayIndex) of `now` as seen in `timeZone`. */
export function getStationDateInfo(now: Date, timeZone: string): StationDateInfo {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour12: false,
  }).formatToParts(now);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const weekdayShort = get("weekday").toLowerCase();
  const WEEKDAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  const weekdayIndex = WEEKDAYS.findIndex((code) => weekdayShort.startsWith(code));

  return {
    year: Number(get("year")),
    month: Number(get("month")),
    day: Number(get("day")),
    weekdayIndex: weekdayIndex === -1 ? 0 : weekdayIndex,
  };
}

/** The day-of-week (0 Sun – 6 Sat) for a plain calendar date. This is a
 * calendar fact, not an instant — no timezone conversion involved. Used for
 * user-picked calendar dates (e.g. from the schedule page's date picker),
 * which already represent a station-local calendar day by construction. */
export function weekdayIndexForDate(year: number, month: number, day: number): number {
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

/** Offset (minutes, tz - UTC) of `timeZone` at the given instant. */
function getOffsetMinutes(instant: Date, timeZone: string): number {
  const tzString = instant.toLocaleString("en-US", { timeZone });
  const utcString = instant.toLocaleString("en-US", { timeZone: "UTC" });
  return (new Date(tzString).getTime() - new Date(utcString).getTime()) / 60_000;
}

/** Builds the absolute Date instant for `minutesSinceMidnight` on a given
 * (year, month, day) in `timeZone`. `minutesSinceMidnight` may exceed 1439
 * (e.g. 1440 = the following midnight) — Date.UTC normalises the overflow. */
export function stationLocalMinutesToInstant(
  year: number,
  month: number,
  day: number,
  minutesSinceMidnight: number,
  timeZone: string
): Date {
  const naiveUtcMs = Date.UTC(year, month - 1, day, 0, minutesSinceMidnight);
  const offset = getOffsetMinutes(new Date(naiveUtcMs), timeZone);
  return new Date(naiveUtcMs - offset * 60_000);
}

/** Adds `days` calendar days to a station-local date, returning the new
 * (year, month, day, weekdayIndex). Handles month/year rollover via Date.UTC. */
export function addStationDays(info: StationDateInfo, days: number): StationDateInfo {
  const probe = new Date(Date.UTC(info.year, info.month - 1, info.day + days));
  return {
    year: probe.getUTCFullYear(),
    month: probe.getUTCMonth() + 1,
    day: probe.getUTCDate(),
    weekdayIndex: (info.weekdayIndex + days + 700) % 7,
  };
}

/** The visitor's own IANA timezone, as the browser reports it. */
export function getVisitorTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

/** True when `a` and `b` show the same wall-clock time at `instant`, so a
 * second "your time" label would only repeat the station time. */
export function sameWallClock(instant: Date, a: string, b: string): boolean {
  const fmt = (timeZone: string) =>
    new Intl.DateTimeFormat("en-US", { timeZone, weekday: "short", hour: "numeric", minute: "2-digit" }).format(instant);
  return fmt(a) === fmt(b);
}

/** Short timezone label for `timeZone` at `instant`, e.g. "EST", "WAT" or
 * "GMT-5" where the browser has no abbreviation. Lagos is always "WAT". */
export function timeZoneAbbreviation(instant: Date, timeZone: string): string {
  if (timeZone === "Africa/Lagos") return "WAT";
  const part = new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "short" })
    .formatToParts(instant)
    .find((p) => p.type === "timeZoneName");
  return part?.value ?? timeZone;
}

/** "7 PM" / "7:30 PM" for an instant in a given timezone. */
export function formatClock(instant: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "2-digit", hour12: true }).formatToParts(instant);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const minute = get("minute");
  return `${get("hour")}${minute === "00" ? "" : `:${minute}`} ${get("dayPeriod").toUpperCase()}`;
}

/** The visitor's local version of a station time range, e.g.
 * "2 PM – 4 PM EST", or null when the visitor is on station time.
 * Prefixed with the weekday when the visitor's day differs from the station's. */
export function formatVisitorRange(
  start: Date,
  end: Date,
  stationTimeZone: string,
  visitorTimeZone: string = getVisitorTimeZone()
): string | null {
  if (sameWallClock(start, stationTimeZone, visitorTimeZone)) return null;
  const day = (timeZone: string) => new Intl.DateTimeFormat("en-US", { timeZone, weekday: "short" }).format(start);
  const dayPrefix = day(visitorTimeZone) !== day(stationTimeZone) ? `${day(visitorTimeZone)} ` : "";
  return `${dayPrefix}${formatClock(start, visitorTimeZone)} – ${formatClock(end, visitorTimeZone)} ${timeZoneAbbreviation(start, visitorTimeZone)}`;
}
