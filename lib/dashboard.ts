/** Counting and exporting RSVP replies. Pure functions, no network. */
import { TIME_ZONE } from "@/lib/event";

export type Attendance = "attending" | "not_attending" | "maybe";
export type Meal = "vegetarian" | "non_vegetarian" | "no_preference";

export type DashboardRow = {
  id: string;
  guest_name: string;
  attendance: Attendance;
  party_size: number;
  meal_preference: Meal | null;
  message: string | null;
  submitted_at: string;
};

export type Summary = {
  replies: number;
  attendingReplies: number;
  maybeReplies: number;
  declinedReplies: number;
  attendingPeople: number;
  maybePeople: number;
  meals: Record<Meal, number>;
};

const people = (row: DashboardRow) => (row.attendance === "not_attending" ? 0 : Math.max(1, row.party_size));

export function summarise(rows: DashboardRow[]): Summary {
  const out: Summary = {
    replies: rows.length,
    attendingReplies: 0,
    maybeReplies: 0,
    declinedReplies: 0,
    attendingPeople: 0,
    maybePeople: 0,
    meals: { vegetarian: 0, non_vegetarian: 0, no_preference: 0 },
  };
  for (const row of rows) {
    if (row.attendance === "attending") {
      out.attendingReplies += 1;
      out.attendingPeople += people(row);
      // One meal choice is stored per reply, so it is counted for the whole party.
      out.meals[row.meal_preference ?? "no_preference"] += people(row);
    } else if (row.attendance === "maybe") {
      out.maybeReplies += 1;
      out.maybePeople += people(row);
    } else {
      out.declinedReplies += 1;
    }
  }
  return out;
}

export type Filter = "all" | Attendance;

export function filterRows(rows: DashboardRow[], filter: Filter, query: string): DashboardRow[] {
  const needle = query.trim().toLowerCase();
  return rows.filter(
    (row) =>
      (filter === "all" || row.attendance === filter) &&
      (!needle ||
        row.guest_name.toLowerCase().includes(needle) ||
        (row.message ?? "").toLowerCase().includes(needle)),
  );
}

/** Spreadsheets run text that starts with these characters as a formula. */
export function csvCell(value: string | number | null | undefined): string {
  let text = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(rows: DashboardRow[]): string {
  const header = ["Name", "Reply", "Guests", "Meal", "Message", "Replied at"];
  const lines = rows.map((row) =>
    [
      row.guest_name,
      row.attendance,
      row.attendance === "not_attending" ? 0 : row.party_size,
      row.attendance === "attending" ? row.meal_preference ?? "no_preference" : "",
      row.message,
      row.submitted_at,
    ]
      .map(csvCell)
      .join(","),
  );
  // The byte-order mark lets Excel read Sinhala and Tamil names correctly.
  return "\uFEFF" + [header.join(","), ...lines].join("\r\n");
}

export function catererText(names: string, summary: Summary): string {
  return [
    `Catering count: ${names}`,
    `Attending: ${summary.attendingPeople} guests`,
    `Vegetarian: ${summary.meals.vegetarian}`,
    `Non-vegetarian: ${summary.meals.non_vegetarian}`,
    `No preference: ${summary.meals.no_preference}`,
    `Still maybe: ${summary.maybePeople} guests`,
  ].join("\n");
}

const dayKey = (iso: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date(iso));

/** Replies per calendar day (Sri Lanka time), oldest first, with empty days filled in. */
export function repliesPerDay(rows: DashboardRow[], maxDays = 30): { day: string; count: number }[] {
  if (rows.length === 0) return [];
  const counts = new Map<string, number>();
  for (const row of rows) counts.set(dayKey(row.submitted_at), (counts.get(dayKey(row.submitted_at)) ?? 0) + 1);
  const days = [...counts.keys()].sort();
  const out: { day: string; count: number }[] = [];
  const end = Date.parse(`${days[days.length - 1]}T00:00:00Z`);
  let start = Date.parse(`${days[0]}T00:00:00Z`);
  start = Math.max(start, end - (maxDays - 1) * 86_400_000);
  for (let t = start; t <= end; t += 86_400_000) {
    const day = new Date(t).toISOString().slice(0, 10);
    out.push({ day, count: counts.get(day) ?? 0 });
  }
  return out;
}

/** Share of replies that arrived within three days of the first one, or null when there are too few to say. */
export function earlyReplyShare(rows: DashboardRow[]): number | null {
  if (rows.length < 10) return null;
  const times = rows.map((r) => Date.parse(r.submitted_at)).sort((a, b) => a - b);
  const early = times.filter((t) => t - times[0] <= 3 * 86_400_000).length;
  return early / times.length;
}

export const newestFirst = (rows: DashboardRow[]) =>
  [...rows].sort((a, b) => Date.parse(b.submitted_at) - Date.parse(a.submitted_at));
