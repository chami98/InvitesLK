/** Wedding-day state, always reckoned in Sri Lanka time (UTC+05:30, no daylight saving). */
import type { CoupleInvite } from "@/lib/data";

export const TIME_ZONE = "Asia/Colombo";
export const DEFAULT_MAX_GUESTS = 10;
const RSVP_LEAD_DAYS = 7;
const OFFSET_MS = 5.5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export type EventPhase = "upcoming" | "today" | "past";

export type EventStatus = {
  phase: EventPhase;
  /** When the first item on the agenda starts (epoch ms), or null if the date is unreadable. */
  startsAt: number | null;
  rsvpOpen: boolean;
  /** Last day for replies, e.g. "December 19, 2026". */
  rsvpDeadlineLabel: string | null;
};

const MONTHS = [
  "january", "february", "march", "april", "may", "june",
  "july", "august", "september", "october", "november", "december",
];

/** Day number (days since the epoch) for a calendar date. */
const toDay = (year: number, month: number, date: number) =>
  Math.floor(Date.UTC(year, month, date) / DAY_MS);

/** Accepts "Saturday, December 5, 2026", "December 5, 2026" or "2026-12-05". */
export function parseEventDay(value: string): number | null {
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (iso) return toDay(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
  const long = /([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})/.exec(value);
  if (!long) return null;
  const month = MONTHS.indexOf(long[1].toLowerCase());
  return month < 0 ? null : toDay(Number(long[3]), month, Number(long[2]));
}

/** "2:30 PM" → minutes after midnight. */
export function parseTimeOfDay(value: string): number {
  const m = /(\d{1,2}):(\d{2})\s*([AP]M)/i.exec(value);
  if (!m) return 0;
  return ((Number(m[1]) % 12) + (m[3].toUpperCase() === "PM" ? 12 : 0)) * 60 + Number(m[2]);
}

/** Epoch ms of a Colombo wall-clock time on the given day. */
export const colomboTime = (day: number, minutes: number) =>
  day * DAY_MS + minutes * 60_000 - OFFSET_MS;

export const colomboDay = (now: number) => Math.floor((now + OFFSET_MS) / DAY_MS);

export const formatDay = (day: number) =>
  new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(day * DAY_MS);

export function getEventStatus(
  couple: Pick<CoupleInvite, "date" | "agenda" | "rsvpDeadline">,
  now: number,
): EventStatus {
  const day = parseEventDay(couple.date);
  if (day === null) {
    return { phase: "upcoming", startsAt: null, rsvpOpen: true, rsvpDeadlineLabel: null };
  }
  const today = colomboDay(now);
  const deadline =
    (couple.rsvpDeadline ? parseEventDay(couple.rsvpDeadline) : null) ?? day - RSVP_LEAD_DAYS;
  const phase: EventPhase = today < day ? "upcoming" : today === day ? "today" : "past";

  return {
    phase,
    startsAt: colomboTime(day, parseTimeOfDay(couple.agenda[0]?.time ?? "")),
    rsvpOpen: phase !== "past" && today <= deadline,
    rsvpDeadlineLabel: formatDay(deadline),
  };
}
