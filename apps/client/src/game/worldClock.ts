// The campus clock (GDD §3.1): online, every player sees the same time of day and the same weekday.
// It is worked out from real time, so it needs no server, keeps running when nobody is playing,
// and every browser arrives at the same answer (to within its own clock's accuracy).
import { LATEST_LIGHTS_OUT, PERIODS, WAKE_UP, WEEKEND_FROM, WEEKEND_TO } from './schedule';

/** real milliseconds per game minute: day (07:00–22:30) ≈ 1 game hour per 80 s; night is compressed (the whole night
 *  ≈ 50 real seconds) */
export const MS_PER_MIN_DAY = 80_000 / 60;
export const MS_PER_MIN_NIGHT = 50_000 / (8.5 * 60);

/** which campus clock this build runs: players on different ones must not share a world (their times would differ) */
export const CLOCK_VERSION = 2;

/** on school days the lessons themselves run faster than the rest of the day: a lesson takes about 40 real seconds */
export const LESSON_SPEED = 1.6;

/** until this instant the campus ran on the old speeds (lessons twice the day's speed, the night in 40 s); from it on, on
 *  the ones above (sleep and lessons a quarter slower). The new clock picks up exactly where the old one was then, so
 *  nobody's time jumps */
const SPEED_CHANGE = Date.UTC(2026, 10, 29, 12, 30);
const OLD = { night: 40_000 / (8.5 * 60), lesson: 2 };

const DAY_MIN = 24 * 60;

/** a stretch of a campus day (07:00 to the next 07:00) and how fast it runs */
interface Stretch { from: number; to: number; ms: number }

/** a campus day as stretches: lessons faster on school days, the night compressed */
function dayPlan(schoolDay: boolean, night: number, lessonSpeed: number): Stretch[] {
  const out: Stretch[] = [];
  let t = WAKE_UP;
  const lessons = schoolDay ? PERIODS.filter((p) => p.kind === 'lesson').sort((a, b) => a.start - b.start) : [];
  for (const p of lessons) {
    if (p.start > t) out.push({ from: t, to: p.start, ms: MS_PER_MIN_DAY });
    out.push({ from: p.start, to: p.end, ms: MS_PER_MIN_DAY / lessonSpeed });
    t = p.end;
  }
  // (the quick night starts at the latest lights out, so the lise's extra half hour is a real one)
  out.push({ from: t, to: LATEST_LIGHTS_OUT, ms: MS_PER_MIN_DAY });
  out.push({ from: LATEST_LIGHTS_OUT, to: DAY_MIN + WAKE_UP, ms: night });
  return out;
}
const length = (plan: Stretch[]) => plan.reduce((n, s) => n + (s.to - s.from) * s.ms, 0);
/** the stretches of a plan between minute `a` and minute `b` of its day (`b` may run past midnight) */
const clip = (plan: Stretch[], a: number, b: number): Stretch[] =>
  plan.filter((s) => s.to > a && s.from < b).map((s) => ({ from: Math.max(s.from, a), to: Math.min(s.to, b), ms: s.ms }));

/** one campus week: Monday to Thursday whole, Friday until 18:00, then Sunday from 15:00 to Monday morning (the
 *  weekend in between is skipped for everyone); `day` is the weekday (0 = Monday) */
type Week = Array<{ day: number; plan: Stretch[] }>;
function weekOf(night: number, lessonSpeed: number): Week {
  const school = dayPlan(true, night, lessonSpeed), free = dayPlan(false, night, lessonSpeed);
  return [
    ...[0, 1, 2, 3].map((day) => ({ day, plan: school })),
    { day: 4, plan: clip(school, WAKE_UP, WEEKEND_FROM) },
    { day: 6, plan: clip(free, WEEKEND_TO, DAY_MIN + WAKE_UP) },
  ];
}

/** a campus clock: weeks of a fixed shape from an anchor instant on which campus day `anchorDay` (a Monday) began at 07:00 */
interface Clock { week: Week; weekMs: number; anchor: number; anchorDay: number }
const clockOf = (week: Week, anchor: number, anchorDay: number): Clock => ({ week, weekMs: week.reduce((n, d) => n + length(d.plan), 0), anchor, anchorDay });

/** where a clock is at real time `now`: whole weeks gone, which day of the week (index), and the fractional minute */
function position(k: Clock, now: number): { weeks: number; i: number; minutes: number } {
  const since = now - k.anchor;
  // whole weeks first (days differ in length), then the day of the week, then the stretch of the day
  const weeks = Math.floor(since / k.weekMs);
  let rest = since - weeks * k.weekMs;
  let i = 0;
  for (; i < k.week.length - 1; i++) {
    const len = length(k.week[i].plan);
    if (rest < len) break;
    rest -= len;
  }
  const plan = k.week[i].plan;
  let minutes = plan[plan.length - 1].to;
  for (const st of plan) {
    const len = (st.to - st.from) * st.ms;
    if (rest < len) { minutes = st.from + rest / st.ms; break; }
    rest -= len;
  }
  return { weeks, i, minutes };
}

/** real milliseconds from the start of a clock's week to day index `i`, minute `minutes` */
function intoWeek(k: Clock, i: number, minutes: number): number {
  let ms = 0;
  for (let d = 0; d < i; d++) ms += length(k.week[d].plan);
  for (const st of k.week[i].plan) {
    if (minutes <= st.from) break;
    ms += (Math.min(minutes, st.to) - st.from) * st.ms;
  }
  return ms;
}

/** the old clock: campus day 3 (a Monday, see `weekday`) began at 07:00 on this instant; any fixed instant would do */
const OLD_CLOCK = clockOf(weekOf(OLD.night, OLD.lesson), Date.UTC(2026, 0, 5), 3);
/** the new clock carries on from where the old one stood at the change: same week count, same day, same minute */
const NEW_CLOCK = (() => {
  const week = weekOf(MS_PER_MIN_NIGHT, LESSON_SPEED);
  const at = position(OLD_CLOCK, SPEED_CHANGE);
  const k = clockOf(week, 0, OLD_CLOCK.anchorDay + at.weeks * 7);
  k.anchor = SPEED_CHANGE - intoWeek(k, at.i, at.minutes);
  return k;
})();

/** a school day and a weekend day in real milliseconds (≈ 19 and 22 minutes) */
export const SCHOOL_DAY_MS = length(dayPlan(true, MS_PER_MIN_NIGHT, LESSON_SPEED));
export const FREE_DAY_MS = length(dayPlan(false, MS_PER_MIN_NIGHT, LESSON_SPEED));

export interface ClockTime { day: number; minutes: number }

/** the campus day and minute at real time `now` (day numbers follow the same calendar as a save's) */
export function worldNow(now = Date.now()): ClockTime {
  const k = now < SPEED_CHANGE ? OLD_CLOCK : NEW_CLOCK;
  const { weeks, i, minutes: m } = position(k, now);
  let day = k.anchorDay + weeks * 7 + k.week[i].day;
  let minutes = m;
  if (minutes >= DAY_MIN) { minutes -= DAY_MIN; day += 1; } // past midnight: tomorrow already
  return { day, minutes: Math.min(DAY_MIN - 1, Math.floor(minutes)) };
}

/**
 * How many days to subtract from campus day numbers to get this player's own day numbers.
 * A player keeps their own day count (their school year is theirs), but the weekday and time must match
 * the campus: this picks the first moment at or after `from` that does, so a player never goes back in time.
 * The result is always a multiple of 7.
 */
export function alignOffset(from: ClockTime, world: ClockTime): number {
  let day = from.day + ((((world.day - from.day) % 7) + 7) % 7);
  if (day * DAY_MIN + world.minutes < from.day * DAY_MIN + from.minutes) day += 7;
  return world.day - day;
}

export const absMinutes = (t: ClockTime) => t.day * DAY_MIN + t.minutes;
