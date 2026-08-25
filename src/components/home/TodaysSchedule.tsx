import { useMemo } from "react";
import { NavLink } from "react-router-dom";
import { CalendarDays } from "lucide-react";
import { useStationSchedule } from "@/hooks/useStationSchedule";
import { DayScheduleTable } from "@/components/schedule/DayScheduleTable";
import { ErrorState, LoadingState } from "@/components/ui/StateViews";
import { env } from "@/lib/env";
import { getCurrentAndNext, getOccurrencesForDate, withStatus } from "@/lib/liveSchedule";
import { getStationDateInfo } from "@/lib/timezone";

const PREVIEW_COUNT = 6;

export function TodaysSchedule() {
  const { data: dayparts, isLoading, isError, refetch } = useStationSchedule();
  const timeZone = env.stationTimezone;
  const list = useMemo(() => dayparts ?? [], [dayparts]);

  const now = useMemo(() => new Date(), []);
  const todayInfo = useMemo(() => getStationDateInfo(now, timeZone), [now, timeZone]);

  const todaysOccurrences = useMemo(
    () => withStatus(getOccurrencesForDate(list, todayInfo, timeZone), now),
    [list, todayInfo, timeZone, now]
  );
  const { next } = useMemo(() => getCurrentAndNext(list, now, timeZone), [list, now, timeZone]);

  // Prefer what's on air now and coming up next; only fall back to today's
  // already-ended slots if nothing remains later today, so the homepage
  // teaser doesn't lead with stale, long-finished programmes.
  const relevant = todaysOccurrences.filter((occurrence) => occurrence.status !== "ended");
  const preview = (relevant.length > 0 ? relevant : todaysOccurrences).slice(0, PREVIEW_COUNT);

  return (
    <section className="bg-surface-muted py-16" aria-labelledby="todays-schedule-heading">
      <div className="container-page">
        <div className="card p-6 sm:p-8">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h2 id="todays-schedule-heading" className="flex items-center gap-2 text-lg font-bold text-ink">
              <CalendarDays className="h-5 w-5 text-brand-600" aria-hidden="true" />
              This Week on Redemption Radio
            </h2>
            <NavLink to="/schedule" className="text-sm font-semibold text-brand-700 hover:underline">
              View Full Schedule →
            </NavLink>
          </div>
          <p className="mb-4 text-xs text-ink-faint">
            Times shown in your local timezone (station broadcasts on {env.stationTimezone.replace("_", " ")}).
          </p>

          {isLoading ? (
            <LoadingState label="Loading today's schedule…" />
          ) : isError ? (
            <ErrorState message="We couldn't load the schedule right now." onRetry={() => refetch()} />
          ) : (
            <DayScheduleTable
              occurrences={preview}
              nextId={next?.daypart.id ?? null}
              emptyMessage="Check the full schedule for upcoming programmes."
            />
          )}
        </div>
      </div>
    </section>
  );
}
