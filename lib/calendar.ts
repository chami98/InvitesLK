import type { CoupleInvite } from "@/lib/data";
import { colomboTime, parseEventDay, parseTimeOfDay, TIME_ZONE } from "@/lib/event";

/** Start of the first agenda item to an hour after the last one. */
function eventWindow(couple: CoupleInvite) {
  const day = parseEventDay(couple.date);
  if (day === null) return null;
  const times = couple.agenda.map((item) => parseTimeOfDay(item.time));
  const first = times[0] ?? 9 * 60;
  const last = Math.max(first, ...times);
  return { start: colomboTime(day, first), end: colomboTime(day, last + 60) };
}

const stamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, "");
const title = (couple: CoupleInvite) => `${couple.partnerA} & ${couple.partnerB}'s wedding`;
const escapeText = (value: string) => value.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");

export function googleCalendarUrl(couple: CoupleInvite): string | null {
  const when = eventWindow(couple);
  if (!when) return null;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title(couple),
    dates: `${stamp(when.start)}/${stamp(when.end)}`,
    location: couple.venue,
    ctz: TIME_ZONE,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

export function buildIcs(couple: CoupleInvite): string | null {
  const when = eventWindow(couple);
  if (!when) return null;
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//InvitesLK//Wedding//EN",
    "BEGIN:VEVENT",
    `UID:${couple.slug}@inviteslk`,
    `DTSTAMP:${stamp(when.start)}`,
    `DTSTART:${stamp(when.start)}`,
    `DTEND:${stamp(when.end)}`,
    `SUMMARY:${escapeText(title(couple))}`,
    `LOCATION:${escapeText(couple.venue)}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
