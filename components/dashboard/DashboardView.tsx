"use client";

import {
  catererText,
  earlyReplyShare,
  filterRows,
  newestFirst,
  repliesPerDay,
  summarise,
  toCsv,
  type Attendance,
  type DashboardRow,
  type Filter,
  type Summary,
} from "@/lib/dashboard";
import { fill, plural, type DashboardText } from "@/lib/dashboard-i18n";
import type { Locale } from "@/lib/i18n";
import { useNow } from "@/components/useNow";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import type { DashboardCouple } from "./DashboardApp";

type Load = { state: "loading" } | { state: "error" } | { state: "ready"; rows: DashboardRow[] };

type Props = {
  couple: DashboardCouple;
  t: DashboardText;
  locale: Locale;
  languagePicker: ReactNode;
  onSignOut: () => void;
  onLocked: () => void;
};

const PAGE = 20;
const MESSAGE_PAGE = 5;

const card = "rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5";
const heading = "text-lg font-semibold text-stone-900";
const button =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-stone-300 bg-white px-4 py-2 text-center leading-snug text-sm font-semibold text-stone-800 hover:bg-stone-100 print:hidden";
const primary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-emerald-800 px-4 py-2 text-center leading-snug text-sm font-semibold text-white hover:bg-emerald-900 print:hidden";

const timeFormat = (locale: Locale, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, { timeZone: "Asia/Colombo", ...options });

/** The page address, known only in the browser. */
function useOrigin() {
  const [origin, setOrigin] = useState("");
  useEffect(() => {
    const id = window.setTimeout(() => setOrigin(window.location.origin), 0);
    return () => window.clearTimeout(id);
  }, []);
  return origin;
}

export function DashboardView({ couple, t, locale, languagePicker, onSignOut, onLocked }: Props) {
  const [load, setLoad] = useState<Load>({ state: "loading" });
  const [refreshing, setRefreshing] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);
  const [justNow, setJustNow] = useState(false);
  const origin = useOrigin();
  const link = `${origin}/${couple.slug}`;

  const markUpdated = useCallback(() => {
    setUpdatedAt(Date.now());
    setJustNow(true);
    window.setTimeout(() => setJustNow(false), 60_000);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/dashboard/${couple.slug}/responses`, { cache: "no-store" })
      .then(async (res) => {
        if (cancelled) return;
        if (res.status === 401) return onLocked();
        if (!res.ok) return setLoad({ state: "error" });
        const body = await res.json();
        setLoad({ state: "ready", rows: body.rows as DashboardRow[] });
        markUpdated();
      })
      .catch(() => !cancelled && setLoad({ state: "error" }));
    return () => {
      cancelled = true;
    };
  }, [couple.slug, onLocked, markUpdated]);

  async function refresh() {
    setRefreshing(true);
    try {
      const res = await fetch(`/api/dashboard/${couple.slug}/responses`, { cache: "no-store" });
      if (res.status === 401) return onLocked();
      if (!res.ok) return setLoad({ state: "error" });
      setLoad({ state: "ready", rows: (await res.json()).rows as DashboardRow[] });
      markUpdated();
    } catch {
      setLoad({ state: "error" });
    } finally {
      setRefreshing(false);
    }
  }

  const status = refreshing
    ? t.refreshing
    : updatedAt === null
      ? ""
      : justNow
        ? t.updatedJustNow
        : fill(t.updatedAt, { time: timeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(updatedAt) });

  return (
    <>
      <PrintStyles />
      <header data-section="header" className="border-b border-stone-200 bg-white print:hidden">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2 sm:px-6">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex min-h-11 items-center gap-2 font-semibold text-stone-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/icon.svg" alt="" width={28} height={28} />
              InvitesLK
            </Link>
            <a href={`/${couple.slug}`} className="inline-flex min-h-11 items-center text-sm font-medium text-emerald-900 underline underline-offset-4">
              {t.backToInvitation}
            </a>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {languagePicker}
            <button type="button" onClick={refresh} disabled={refreshing} className={button}>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className={refreshing ? "motion-safe:animate-spin" : ""}>
                <path d="M21 12a9 9 0 1 1-3-6.7M21 4v5h-5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {t.refresh}
            </button>
            <button type="button" onClick={onSignOut} className={button}>
              {t.signOut}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-4 px-4 py-5 sm:px-6">
        <Hero couple={couple} t={t} load={load} locale={locale} />

        <div data-section="quick" className="flex flex-wrap items-center gap-2" role="group" aria-label={t.quickActions}>
          <a className={primary} href={`https://wa.me/?text=${encodeURIComponent(fill(t.shareMessage, { names: couple.names, url: link }))}`} target="_blank" rel="noopener noreferrer">
            {t.whatsapp}
          </a>
          <CopyButton text={link} label={t.copyLink} t={t} />
          <a className={button} href={`/rsvp/${couple.slug}/seating`}>
            {t.seating}
          </a>
          <p role="status" aria-live="polite" className="ml-auto text-sm text-stone-700 print:hidden">
            {status}
          </p>
        </div>

        {load.state === "loading" && <Skeleton t={t} />}
        {load.state === "error" && (
          <div role="alert" className={`${card} text-center`}>
            <p className="font-medium text-red-800">{t.loadFailed}</p>
            <button type="button" onClick={refresh} className={`${primary} mt-3`}>
              {t.retry}
            </button>
          </div>
        )}
        {load.state === "ready" && <Loaded couple={couple} t={t} locale={locale} rows={load.rows} link={link} />}
        <p className="pb-4 text-center text-xs text-stone-600 print:hidden">{t.privacy}</p>
      </main>
    </>
  );
}

// ─── Hero ────────────────────────────────────────────────────────────────────

function Hero({ couple, t, load, locale }: { couple: DashboardCouple; t: DashboardText; load: Load; locale: Locale }) {
  const now = useNow(couple.now, 30_000);
  const diff = couple.startsAt === null ? null : couple.startsAt - now;
  const past = couple.phase === "past";
  const summary = load.state === "ready" ? summarise(load.rows) : null;

  return (
    <section data-section="hero" className="rounded-2xl bg-emerald-950 px-5 py-4 text-white shadow-sm sm:px-6 md:flex md:items-center md:justify-between md:gap-6">
      <div>
        <h1 className="text-2xl sm:text-3xl" style={{ fontFamily: "var(--font-playfair), serif" }}>
          {couple.names}
        </h1>
        <p className="mt-1 text-emerald-100">
          {couple.date} · {couple.venue}
        </p>
      </div>

      <div className="mt-4 md:mt-0 md:text-right">
        {past ? (
          <>
            <p className="text-lg font-semibold">{t.thanksTitle}</p>
            {summary && (
              <p className="mt-0.5 text-sm text-emerald-100">
                {fill(t.thanksBody, {
                  guests: plural(locale, t.guestCount, summary.attendingPeople),
                  replies: plural(locale, t.replyCount, summary.replies),
                })}
              </p>
            )}
          </>
        ) : couple.phase === "today" || (diff !== null && diff <= 0) ? (
          <p className="text-lg font-semibold">{t.today}</p>
        ) : diff !== null ? (
          <>
            <p className="text-sm text-emerald-100">{t.countdownUntil}</p>
            <dl className="mt-1 flex gap-5 md:justify-end">
              {[
                [Math.floor(diff / 86_400_000), t.days],
                [Math.floor((diff % 86_400_000) / 3_600_000), t.hours],
                [Math.floor((diff % 3_600_000) / 60_000), t.minutes],
              ].map(([value, label]) => (
                <div key={label as string}>
                  <dd className="text-3xl font-semibold tabular-nums">{value}</dd>
                  <dt className="text-xs uppercase tracking-wider text-emerald-100">{label}</dt>
                </div>
              ))}
            </dl>
          </>
        ) : null}
      </div>
    </section>
  );
}

// ─── Loading skeleton, same grid as the loaded page ──────────────────────────

const bone = "rounded bg-stone-200 motion-safe:animate-pulse";

function Skeleton({ t }: { t: DashboardText }) {
  const block = (h: string) => <div className={`${card}`}><div className={`${bone} h-5 w-1/3`} /><div className={`${bone} mt-3 ${h}`} /></div>;
  return (
    <div role="status" aria-label={t.loading} className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={card}>
            <div className={`${bone} h-4 w-1/2`} />
            <div className={`${bone} mt-3 h-9 w-2/3`} />
            <div className={`${bone} mt-2 h-3 w-1/3`} />
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_21rem]">
        <div className="space-y-4">
          {block("h-64")}
          {block("h-32")}
        </div>
        <div className="space-y-4">
          {block("h-28")}
          {block("h-36")}
          {block("h-40")}
        </div>
      </div>
      <span className="sr-only">{t.loading}</span>
    </div>
  );
}

// ─── Everything that needs the replies ───────────────────────────────────────

function readValue(key: string): string {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

const validNumber = (value: string) => value === "" || (/^\d{1,5}$/.test(value) && Number(value) <= 99999);

function Loaded({ couple, t, locale, rows, link }: { couple: DashboardCouple; t: DashboardText; locale: Locale; rows: DashboardRow[]; link: string }) {
  const ordered = newestFirst(rows);
  const summary = summarise(ordered);
  const newest = ordered[0]?.submitted_at;

  // Replies that arrived after the last time this device opened the dashboard.
  const [lastSeen] = useState(() => readValue(`dash-seen-${couple.slug}`));
  useEffect(() => {
    if (newest) {
      try {
        localStorage.setItem(`dash-seen-${couple.slug}`, newest);
      } catch {}
    }
  }, [newest, couple.slug]);
  const isNew = (row: DashboardRow) => lastSeen !== "" && Date.parse(row.submitted_at) > Date.parse(lastSeen);

  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [invited, setInvited] = useState(() => readValue(`dash-invited-${couple.slug}`));
  const [capacity, setCapacity] = useState(() => readValue(`dash-capacity-${couple.slug}`));
  const invitedInput = useRef<HTMLInputElement>(null);

  const setNumber = (key: string, set: (v: string) => void) => (value: string) => {
    set(value);
    if (validNumber(value)) {
      try {
        localStorage.setItem(key, value);
      } catch {}
    }
  };

  const invitedCount = validNumber(invited) ? Number(invited) : 0;
  const toggle = (next: Attendance) => setFilter((current) => (current === next ? "all" : next));
  const focusInvited = () => {
    invitedInput.current?.scrollIntoView({ block: "center", behavior: "auto" });
    invitedInput.current?.focus();
  };

  if (rows.length === 0) {
    return (
      <div className="grid gap-4 lg:grid-cols-[1fr_21rem]">
        <section className={`${card} text-center`}>
          <h2 className={heading}>{t.emptyTitle}</h2>
          <p className="mx-auto mt-1 max-w-md text-stone-700">{t.emptyBody}</p>
          <a
            className={`${primary} mt-4`}
            href={`https://wa.me/?text=${encodeURIComponent(fill(t.shareMessage, { names: couple.names, url: link }))}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.whatsapp}
          </a>
        </section>
        <aside className="space-y-4">
          <ShareCard t={t} link={link} />
          <Planning t={t} summary={summary} invited={invited} capacity={capacity} onInvited={setNumber(`dash-invited-${couple.slug}`, setInvited)} onCapacity={setNumber(`dash-capacity-${couple.slug}`, setCapacity)} invitedInput={invitedInput} />
        </aside>
      </div>
    );
  }

  return (
    <>
      <section data-section="summary" className="grid grid-cols-2 gap-3 md:grid-cols-4" aria-label={t.replies}>
        <FilterStat label={t.attending} active={filter === "attending"} onClick={() => toggle("attending")} t={t}
          value={summary.attendingPeople} unit={plural(locale, t.guestUnit, summary.attendingPeople)} sub={plural(locale, t.replyCount, summary.attendingReplies)} tone="text-emerald-900" />
        <FilterStat label={t.maybe} active={filter === "maybe"} onClick={() => toggle("maybe")} t={t}
          value={summary.maybePeople} unit={plural(locale, t.guestUnit, summary.maybePeople)} sub={plural(locale, t.replyCount, summary.maybeReplies)} tone="text-amber-900" />
        <FilterStat label={t.declined} active={filter === "not_attending"} onClick={() => toggle("not_attending")} t={t}
          value={summary.declinedReplies} unit={plural(locale, t.replyUnit, summary.declinedReplies)} sub="" tone="text-stone-800" />
        <div className={`${card} flex flex-col`}>
          <p className="text-sm font-medium text-stone-700">{t.waiting}</p>
          {invitedCount > 0 ? (
            <>
              <p className="mt-1 text-3xl font-semibold tabular-nums text-stone-800">
                {Math.max(0, invitedCount - summary.replies)}
                <span className="ml-1 text-sm font-normal text-stone-600">{plural(locale, t.replyUnit, Math.max(0, invitedCount - summary.replies))}</span>
              </p>
              <p className="min-h-5 text-xs text-stone-700">
                {summary.replies >= invitedCount ? t.allReplied : fill(t.repliedOf, { replies: summary.replies, invited: invitedCount })}
              </p>
              <div
                role="progressbar"
                aria-label={fill(t.repliedOf, { replies: summary.replies, invited: invitedCount })}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.min(100, Math.round((summary.replies / invitedCount) * 100))}
                className="mt-2 h-1.5 overflow-hidden rounded-full bg-stone-200"
              >
                <div className="h-full bg-emerald-700" style={{ width: `${Math.min(100, (summary.replies / invitedCount) * 100)}%` }} />
              </div>
            </>
          ) : (
            <>
              <button type="button" onClick={focusInvited} className="mt-1 inline-flex min-h-11 items-center self-start text-left text-sm font-semibold text-emerald-900 underline underline-offset-4">
                {t.addInvitesSent}
              </button>
              <p className="min-h-5" />
            </>
          )}
        </div>
      </section>

      <div className="grid items-start gap-4 lg:grid-cols-[1fr_21rem]">
        <div className="space-y-4">
          <Replies t={t} locale={locale} rows={ordered} isNew={isNew} filter={filter} setFilter={setFilter} query={query} setQuery={setQuery} />
          <Messages couple={couple} t={t} rows={ordered} />
          <Timeline t={t} rows={ordered} locale={locale} />
        </div>
        <aside className="space-y-4 lg:sticky lg:top-4">
          <ShareCard t={t} link={link} />
          <Meals couple={couple} t={t} summary={summary} />
          <Planning t={t} summary={summary} invited={invited} capacity={capacity} onInvited={setNumber(`dash-invited-${couple.slug}`, setInvited)} onCapacity={setNumber(`dash-capacity-${couple.slug}`, setCapacity)} invitedInput={invitedInput} />
          <Export couple={couple} t={t} rows={ordered} />
        </aside>
      </div>
    </>
  );
}

function FilterStat({ label, value, unit, sub, tone, active, onClick, t }: { label: string; value: number; unit: string; sub: string; tone: string; active: boolean; onClick: () => void; t: DashboardText }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={`${fill(t.filterByStatus, { status: label })}: ${value} ${unit}`}
      onClick={onClick}
      className={`${card} flex flex-col items-start text-left hover:bg-stone-50 ${active ? "ring-2 ring-emerald-800" : ""}`}
    >
      <span className="text-sm font-medium text-stone-700">{label}</span>
      <span className={`mt-1 text-3xl font-semibold tabular-nums ${tone}`}>
        {value}
        <span className="ml-1 text-sm font-normal text-stone-600">{unit}</span>
      </span>
      <span className="min-h-5 text-xs text-stone-700">{sub}</span>
    </button>
  );
}

// ─── Replies ─────────────────────────────────────────────────────────────────

const icons: Record<Attendance, ReactNode> = {
  attending: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  maybe: <path d="M9.5 9a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1 1-1.1 1.8M12 17h.01" />,
  not_attending: <path d="M6 6l12 12M18 6L6 18" />,
};

function Badge({ attendance, label }: { attendance: Attendance; label: string }) {
  const style = {
    attending: "border-emerald-800 bg-emerald-800 text-white",
    maybe: "border-dashed border-amber-800 bg-amber-50 text-amber-950",
    not_attending: "border-stone-400 bg-white text-stone-800",
  }[attendance];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style}`}>
      <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {icons[attendance]}
      </svg>
      {label}
    </span>
  );
}

function Replies({ t, locale, rows, isNew, filter, setFilter, query, setQuery }: {
  t: DashboardText; locale: Locale; rows: DashboardRow[]; isNew: (r: DashboardRow) => boolean;
  filter: Filter; setFilter: (f: Filter) => void; query: string; setQuery: (q: string) => void;
}) {
  const [limit, setLimit] = useState(PAGE);
  const shown = filterRows(rows, filter, query);
  const count = (f: Filter) => (f === "all" ? rows.length : rows.filter((r) => r.attendance === f).length);
  const tabs: [Filter, string][] = [["all", t.all], ["attending", t.attending], ["maybe", t.maybe], ["not_attending", t.declined]];
  const label = { attending: t.attending, maybe: t.maybe, not_attending: t.declined } as const;
  const meal = { vegetarian: t.vegetarian, non_vegetarian: t.nonVegetarian } as const;
  const clear = () => { setFilter("all"); setQuery(""); setLimit(PAGE); };

  return (
    <section data-section="replies" className={card}>
      <h2 className={heading}>{t.replies}</h2>
      <div className="mt-3 flex flex-wrap gap-2 print:hidden" role="group" aria-label={t.replies}>
        {tabs.map(([key, text]) => (
          <button
            key={key}
            type="button"
            aria-pressed={filter === key}
            onClick={() => { setFilter(key); setLimit(PAGE); }}
            className={`min-h-11 rounded-full border px-4 text-sm font-semibold ${filter === key ? "border-emerald-900 bg-emerald-900 text-white" : "border-stone-300 bg-white text-stone-800 hover:bg-stone-100"}`}
          >
            {text} <span className="tabular-nums">({count(key)})</span>
          </button>
        ))}
      </div>
      <label className="mt-3 block print:hidden">
        <span className="sr-only">{t.search}</span>
        <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setLimit(PAGE); }} placeholder={t.search} className="min-h-11 w-full rounded-lg border border-stone-300 px-3" />
      </label>

      {shown.length === 0 ? (
        <div className="py-8 text-center">
          <p className="font-semibold text-stone-900">{t.noMatchesTitle}</p>
          <p className="mt-1 text-sm text-stone-700">{t.noMatchesBody}</p>
          <button type="button" onClick={clear} className={`${button} mt-3`}>
            {t.clearFilters}
          </button>
        </div>
      ) : (
        <>
          <ul className="mt-3 divide-y divide-stone-200">
            {shown.map((row, i) => (
              <li key={row.id} className={`py-3 ${i >= limit ? "hidden print:list-item" : ""}`}>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-semibold text-stone-900">{row.guest_name}</span>
                  <Badge attendance={row.attendance} label={label[row.attendance]} />
                  {isNew(row) && <span className="rounded-full bg-stone-900 px-2 py-0.5 text-xs font-semibold text-white">{t.newMarker}</span>}
                  <time dateTime={row.submitted_at} className="ml-auto text-xs text-stone-700">
                    {timeFormat(locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(row.submitted_at))}
                  </time>
                </div>
                {row.attendance !== "not_attending" && (
                  <p className="mt-1 text-sm text-stone-700">
                    {plural(locale, t.guestCount, row.party_size)}
                    {row.attendance === "attending" && row.meal_preference && row.meal_preference !== "no_preference" && <> · {meal[row.meal_preference]}</>}
                  </p>
                )}
                {row.message && (
                  <p className="mt-2 border-l-2 border-stone-300 pl-3 text-stone-800">
                    <span className="sr-only">{t.messageLabel}: </span>“{row.message}”
                  </p>
                )}
              </li>
            ))}
          </ul>
          {shown.length > limit && (
            <button type="button" onClick={() => setLimit(limit + PAGE)} className={`${button} mt-3 w-full`}>
              {fill(t.showMore, { n: Math.min(PAGE, shown.length - limit) })}
            </button>
          )}
        </>
      )}
    </section>
  );
}

function Messages({ couple, t, rows }: { couple: DashboardCouple; t: DashboardText; rows: DashboardRow[] }) {
  const [limit, setLimit] = useState(MESSAGE_PAGE);
  const withMessage = rows.filter((r) => r.message);
  const text = withMessage.map((r) => `${r.guest_name}: ${r.message}`).join("\n\n");
  return (
    <section data-section="messages" className={card}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className={heading}>{t.messages}</h2>
        {withMessage.length > 0 && (
          <div className="flex gap-2">
            <CopyButton text={text} label={t.copyMessages} t={t} />
            <button type="button" className={button} onClick={() => printSection("messages")}>
              {t.printMessages}
            </button>
          </div>
        )}
      </div>
      {withMessage.length === 0 ? (
        <p className="mt-2 text-stone-700">{t.noMessages}</p>
      ) : (
        <>
          <p className="hidden print:block print:text-2xl">{couple.names}</p>
          <ul className="mt-3 space-y-4">
            {withMessage.map((r, i) => (
              <li key={r.id} className={i >= limit ? "hidden print:list-item" : ""}>
                <blockquote className="border-l-4 border-emerald-800 pl-3 text-lg leading-relaxed text-stone-900" style={{ fontFamily: "var(--font-lora), serif" }}>
                  {r.message}
                </blockquote>
                <p className="mt-1 pl-3 text-sm font-medium text-stone-700">{r.guest_name}</p>
              </li>
            ))}
          </ul>
          {withMessage.length > limit && (
            <button type="button" onClick={() => setLimit(limit + MESSAGE_PAGE)} className={`${button} mt-3 w-full`}>
              {fill(t.showMore, { n: Math.min(MESSAGE_PAGE, withMessage.length - limit) })}
            </button>
          )}
        </>
      )}
    </section>
  );
}

function Timeline({ t, rows, locale }: { t: DashboardText; rows: DashboardRow[]; locale: Locale }) {
  const days = repliesPerDay(rows);
  const max = Math.max(1, ...days.map((d) => d.count));
  const share = earlyReplyShare(rows);
  const fmt = (day: string) => new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, { day: "numeric", month: "short", timeZone: "UTC" }).format(Date.parse(`${day}T00:00:00Z`));
  const labelled = days.length <= 14;
  return (
    <section data-section="timeline" className={card}>
      <h2 className={heading}>{days.length < 3 ? t.timelineFew : t.timeline}</h2>
      {days.length < 3 ? (
        <dl className="mt-2 divide-y divide-stone-200">
          {days.map((d) => (
            <div key={d.day} className="flex justify-between py-2">
              <dt className="text-stone-800">{fmt(d.day)}</dt>
              <dd className="font-semibold tabular-nums">{plural(locale, t.replyCount, d.count)}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <>
          <div className="mx-auto" style={{ width: `min(100%, ${days.length * 2.75}rem)` }}>
            <div className="mt-4 flex h-28 items-end gap-1.5" role="img" aria-label={days.map((d) => `${fmt(d.day)}: ${d.count}`).join(", ")}>
              {days.map((d) => (
                <div key={d.day} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end">
                  {labelled && <span className="mb-0.5 text-xs tabular-nums text-stone-800">{d.count}</span>}
                  <div className="w-full rounded-t bg-emerald-700" style={{ height: `${Math.max(3, (d.count / max) * 80)}%`, opacity: d.count ? 1 : 0.3 }} />
                </div>
              ))}
            </div>
            <p className="mt-1 flex justify-between text-xs text-stone-700">
              <span>{fmt(days[0].day)}</span>
              <span>{fmt(days[days.length - 1].day)}</span>
            </p>
          </div>
        </>
      )}
      {share !== null && <p className="mt-2 text-sm text-stone-700">{fill(t.earlyShare, { pct: Math.round(share * 100) })}</p>}
    </section>
  );
}

// ─── Sidebar ─────────────────────────────────────────────────────────────────

function CopyButton({ text, label, t }: { text: string; label: string; t: DashboardText }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={button}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          window.setTimeout(() => setDone(false), 2000);
        } catch {}
      }}
    >
      {done ? t.copied : label}
      <span role="status" aria-live="polite" className="sr-only">
        {done ? t.copied : ""}
      </span>
    </button>
  );
}

function ShareCard({ t, link }: { t: DashboardText; link: string }) {
  return (
    <section data-section="share" className={card}>
      <h2 className={heading}>{t.share}</h2>
      <p className="mt-1 text-sm text-stone-700">{t.shareHint}</p>
      <label htmlFor="dash-link" className="mt-3 block text-sm font-medium text-stone-900">
        {t.link}
      </label>
      <input id="dash-link" readOnly value={link} onFocus={(e) => e.currentTarget.select()} className="mt-1 min-h-11 w-full rounded-lg border border-stone-300 bg-stone-50 px-3 text-sm" />
    </section>
  );
}

function Meals({ couple, t, summary }: { couple: DashboardCouple; t: DashboardText; summary: Summary }) {
  const rows: [string, number][] = [
    [t.vegetarian, summary.meals.vegetarian],
    [t.nonVegetarian, summary.meals.non_vegetarian],
    [t.noPreference, summary.meals.no_preference],
  ];
  const total = rows.reduce((s, [, n]) => s + n, 0);
  return (
    <section data-section="meals" className={card}>
      <h2 className={heading}>{t.meals}</h2>
      <dl className="mt-3 space-y-3">
        {rows.map(([label, n]) => (
          <div key={label}>
            <div className="flex justify-between">
              <dt className="text-stone-800">{label}</dt>
              <dd className="font-semibold tabular-nums">{n}</dd>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-stone-200" aria-hidden="true">
              <div className="h-full bg-emerald-700" style={{ width: `${total ? (n / total) * 100 : 0}%` }} />
            </div>
          </div>
        ))}
        <div className="flex justify-between border-t border-stone-200 pt-2">
          <dt className="font-semibold text-stone-900">{t.mealsTotal}</dt>
          <dd className="font-semibold tabular-nums">{total}</dd>
        </div>
      </dl>
      <p className="mt-2 text-xs text-stone-700">{t.mealsNote}</p>
      <div className="mt-3">
        <CopyButton text={catererText(couple.names, summary)} label={t.copyCaterer} t={t} />
      </div>
    </section>
  );
}

function NumberField({ id, label, hint, invalid, value, onChange, inputRef }: { id: string; label: string; hint: string; invalid: string; value: string; onChange: (v: string) => void; inputRef?: RefObject<HTMLInputElement | null> }) {
  const bad = !validNumber(value);
  return (
    <div>
      <label htmlFor={`dash-${id}`} className="text-sm font-medium text-stone-900">
        {label}
      </label>
      <input
        id={`dash-${id}`}
        ref={inputRef}
        inputMode="numeric"
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value.trim())}
        aria-invalid={bad || undefined}
        aria-describedby={`dash-${id}-hint`}
        className={`mt-1 min-h-11 w-full rounded-lg border px-3 tabular-nums ${bad ? "border-red-700" : "border-stone-300"}`}
      />
      <p id={`dash-${id}-hint`} className={`mt-1 text-xs ${bad ? "font-medium text-red-800" : "text-stone-700"}`}>
        {bad ? invalid : hint}
      </p>
    </div>
  );
}

function Planning({ t, summary, invited, capacity, onInvited, onCapacity, invitedInput }: {
  t: DashboardText; summary: Summary; invited: string; capacity: string;
  onInvited: (v: string) => void; onCapacity: (v: string) => void; invitedInput: RefObject<HTMLInputElement | null>;
}) {
  const cap = validNumber(capacity) ? Number(capacity) : 0;
  const filled = summary.attendingPeople;
  const left = cap - filled;
  const pct = cap ? Math.min(100, (filled / cap) * 100) : 0;
  const over = cap > 0 && left < 0;
  const near = cap > 0 && !over && filled / cap >= 0.9;

  return (
    <section data-section="settings" className={card}>
      <h2 className={heading}>{t.planning}</h2>
      <div className="mt-3 space-y-4">
        <NumberField id="invited" label={t.invitesSent} hint={t.invitesHint} invalid={t.invalidNumber} value={invited} onChange={onInvited} inputRef={invitedInput} />
        <NumberField id="capacity" label={t.capacity} hint={t.capacityHint} invalid={t.invalidNumber} value={capacity} onChange={onCapacity} />
      </div>
      {cap > 0 && (
        <div className="mt-4 border-t border-stone-200 pt-3">
          <p className="text-sm font-medium text-stone-900">{fill(t.placesFilled, { n: filled, cap })}</p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-stone-200" role="progressbar" aria-label={fill(t.placesFilled, { n: filled, cap })} aria-valuemin={0} aria-valuemax={cap} aria-valuenow={Math.min(filled, cap)}>
            <div className={over ? "h-full bg-red-700" : near ? "h-full bg-amber-600" : "h-full bg-emerald-700"} style={{ width: `${pct}%` }} />
          </div>
          <p role={over ? "alert" : "status"} className={`mt-2 text-sm font-medium ${over ? "text-red-800" : near ? "text-amber-900" : "text-stone-800"}`}>
            {over ? fill(t.overCapacity, { n: -left }) : near ? fill(t.nearLimit, { n: left }) : fill(t.roomLeft, { n: left })}
          </p>
          {summary.maybePeople > 0 && <p className="text-sm text-stone-700">{fill(t.maybeNote, { n: summary.maybePeople })}</p>}
        </div>
      )}
      <p className="mt-3 text-xs text-stone-700">{t.savedHere}</p>
    </section>
  );
}

function Export({ couple, t, rows }: { couple: DashboardCouple; t: DashboardText; rows: DashboardRow[] }) {
  function download() {
    const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${couple.slug}-rsvps.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <section data-section="export" className={card}>
      <h2 className={heading}>{t.export}</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={primary} onClick={download}>
          {t.downloadCsv}
        </button>
        <button type="button" className={button} onClick={() => printSection("sheet")}>
          {t.printMessages}
        </button>
      </div>
    </section>
  );
}

// ─── Printing ────────────────────────────────────────────────────────────────

function printSection(target: "messages" | "sheet") {
  document.documentElement.dataset.print = target;
  window.print();
  delete document.documentElement.dataset.print;
}

function PrintStyles() {
  return (
    <style>{`
      @media print {
        html[data-print="messages"] [data-section]:not([data-section="messages"]) { display: none !important; }
        html[data-print="sheet"] [data-section="messages"],
        html[data-print="sheet"] [data-section="share"],
        html[data-print="sheet"] [data-section="timeline"],
        html[data-print="sheet"] [data-section="settings"],
        html[data-print="sheet"] [data-section="export"],
        html[data-print="sheet"] [data-section="quick"],
        html[data-print="sheet"] [data-section="header"] { display: none !important; }
        [data-section="quick"], [data-section="header"] { display: none !important; }
        body { background: #fff; }
        main { max-width: none; }
        .lg\\:sticky { position: static !important; }
      }
    `}</style>
  );
}
