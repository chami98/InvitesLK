"use client";

import {
  catererText,
  earlyReplyShare,
  filterRows,
  newestFirst,
  repliesPerDay,
  summarise,
  toCsv,
  type DashboardRow,
  type Filter,
  type Summary,
} from "@/lib/dashboard";
import { fill, type DashboardText } from "@/lib/dashboard-i18n";
import type { Locale } from "@/lib/i18n";
import { useNow } from "@/components/useNow";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import type { DashboardCouple } from "./DashboardApp";

type Load =
  | { state: "loading" }
  | { state: "error" }
  | { state: "ready"; rows: DashboardRow[] };

type Props = {
  couple: DashboardCouple;
  t: DashboardText;
  locale: Locale;
  languagePicker: ReactNode;
  onSignOut: () => void;
  onLocked: () => void;
};

const card = "rounded-2xl border border-stone-200 bg-white p-4 sm:p-5 shadow-sm";
const heading = "text-lg font-semibold text-stone-900";
const button =
  "inline-flex min-h-11 items-center justify-center rounded-lg border border-stone-300 bg-white px-4 text-sm font-semibold text-stone-800 hover:bg-stone-100";
const primary =
  "inline-flex min-h-11 items-center justify-center rounded-lg bg-emerald-800 px-4 text-sm font-semibold text-white hover:bg-emerald-900";

export function DashboardView({ couple, t, locale, languagePicker, onSignOut, onLocked }: Props) {
  const [load, setLoad] = useState<Load>({ state: "loading" });

  const fetchRows = useCallback(async (): Promise<Load> => {
    try {
      const res = await fetch(`/api/dashboard/${couple.slug}/responses`, { cache: "no-store" });
      if (res.status === 401) return { state: "loading" };
      if (!res.ok) return { state: "error" };
      const body = await res.json();
      return { state: "ready", rows: body.rows as DashboardRow[] };
    } catch {
      return { state: "error" };
    }
  }, [couple.slug]);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/dashboard/${couple.slug}/responses`, { cache: "no-store" })
      .then(async (res) => {
        if (cancelled) return;
        if (res.status === 401) return onLocked();
        if (!res.ok) return setLoad({ state: "error" });
        const body = await res.json();
        setLoad({ state: "ready", rows: body.rows as DashboardRow[] });
      })
      .catch(() => !cancelled && setLoad({ state: "error" }));
    return () => {
      cancelled = true;
    };
  }, [couple.slug, onLocked]);

  async function refresh() {
    const next = await fetchRows();
    if (next.state === "loading") return onLocked();
    setLoad(next);
  }

  return (
    <>
      <PrintStyles />
      <header data-section="header" className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <a href={`/${couple.slug}`} className="text-sm font-medium text-emerald-900 underline underline-offset-4">
            {t.backToInvitation}
          </a>
          <div className="flex flex-wrap items-center gap-2">
            {languagePicker}
            <button type="button" onClick={refresh} className={button}>
              {t.refresh}
            </button>
            <button type="button" onClick={onSignOut} className={button}>
              {t.signOut}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-5 px-4 py-6 sm:px-6">
        <Hero couple={couple} t={t} load={load} />
        {load.state === "loading" && (
          <p role="status" className="py-10 text-center text-stone-600">
            {t.loading}
          </p>
        )}
        {load.state === "error" && (
          <div role="alert" className={`${card} text-center`}>
            <p className="font-medium text-red-800">{t.loadFailed}</p>
            <button type="button" onClick={refresh} className={`${primary} mt-3`}>
              {t.retry}
            </button>
          </div>
        )}
        {load.state === "ready" && <Loaded couple={couple} t={t} locale={locale} rows={load.rows} />}
        <p className="pb-6 text-center text-xs text-stone-600">{t.privacy}</p>
      </main>
    </>
  );
}

// ─── Header and countdown ────────────────────────────────────────────────────

function Hero({ couple, t, load }: { couple: DashboardCouple; t: DashboardText; load: Load }) {
  const now = useNow(couple.now, 30_000);
  const summary = load.state === "ready" ? summarise(load.rows) : null;
  const diff = couple.startsAt === null ? null : couple.startsAt - now;
  const past = couple.phase === "past";

  return (
    <section data-section="hero" className="rounded-2xl bg-emerald-950 p-5 text-white shadow-sm sm:p-6">
      <h1 className="text-3xl sm:text-4xl" style={{ fontFamily: "var(--font-playfair), serif" }}>
        {couple.names}
      </h1>
      <p className="mt-1 text-emerald-100">
        {couple.date} · {couple.venue}
      </p>

      {past ? (
        <div className="mt-4">
          <p className="text-xl font-semibold">{t.thanksTitle}</p>
          {summary && (
            <p className="mt-1 text-emerald-100">
              {fill(t.thanksBody, { people: summary.attendingPeople, replies: summary.replies })}
            </p>
          )}
        </div>
      ) : couple.phase === "today" || (diff !== null && diff <= 0) ? (
        <p className="mt-4 text-xl font-semibold">{t.today}</p>
      ) : diff !== null ? (
        <div className="mt-4">
          <p className="text-sm text-emerald-100">{t.countdownUntil}</p>
          <dl className="mt-1 flex gap-5">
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
        </div>
      ) : null}

      {summary && !past && (
        <p className="mt-4 border-t border-emerald-800 pt-3 text-base">
          {summary.replies === 0
            ? t.headlineNone
            : fill(t.headline, {
                replies: summary.replies,
                people: summary.attendingPeople,
                declined: summary.declinedReplies,
              })}
        </p>
      )}
    </section>
  );
}

// ─── Everything that needs the replies ───────────────────────────────────────

function readNumber(key: string): string {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

function Loaded({ couple, t, locale, rows }: { couple: DashboardCouple; t: DashboardText; locale: Locale; rows: DashboardRow[] }) {
  const ordered = newestFirst(rows);
  const summary = summarise(ordered);
  const newest = ordered[0]?.submitted_at;

  // Replies that arrived after the last time this device opened the dashboard.
  const [lastSeen] = useState(() => readNumber(`dash-seen-${couple.slug}`));
  useEffect(() => {
    if (newest) {
      try {
        localStorage.setItem(`dash-seen-${couple.slug}`, newest);
      } catch {}
    }
  }, [newest, couple.slug]);
  const isNew = (row: DashboardRow) => lastSeen !== "" && Date.parse(row.submitted_at) > Date.parse(lastSeen);

  const [invited, setInvited] = useState(() => readNumber(`dash-invited-${couple.slug}`));
  const [capacity, setCapacity] = useState(() => readNumber(`dash-capacity-${couple.slug}`));
  const save = (key: string, value: string, set: (v: string) => void) => {
    const clean = value.replace(/\D/g, "").slice(0, 5);
    set(clean);
    try {
      localStorage.setItem(key, clean);
    } catch {}
  };

  if (rows.length === 0) {
    return (
      <>
        <section className={`${card} text-center`}>
          <h2 className={heading}>{t.emptyTitle}</h2>
          <p className="mx-auto mt-1 max-w-md text-stone-700">{t.emptyBody}</p>
        </section>
        <ShareKit couple={couple} t={t} />
      </>
    );
  }

  return (
    <>
      <section data-section="summary" className="grid grid-cols-2 gap-3 md:grid-cols-4" aria-label={t.replies}>
        <Stat label={t.attending} value={summary.attendingPeople} unit={t.guestsUnit} sub={`${summary.attendingReplies} ${t.repliesUnit}`} tone="text-emerald-900" />
        <Stat label={t.maybe} value={summary.maybePeople} unit={t.guestsUnit} sub={`${summary.maybeReplies} ${t.repliesUnit}`} tone="text-amber-900" />
        <Stat label={t.declined} value={summary.declinedReplies} unit={t.repliesUnit} tone="text-stone-800" />
        <Stat
          label={t.waiting}
          value={invited ? Math.max(0, Number(invited) - summary.replies) : null}
          unit={t.repliesUnit}
          sub={invited ? undefined : t.invitesSent}
          tone="text-stone-800"
        />
      </section>

      <div className="grid gap-5 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-5">
          <Replies t={t} locale={locale} rows={ordered} isNew={isNew} />
          <Messages couple={couple} t={t} rows={ordered} />
        </div>
        <aside className="space-y-5">
          <Headcount t={t} summary={summary} capacity={Number(capacity) || 0} />
          <Meals couple={couple} t={t} summary={summary} />
          <section data-section="settings" className={card}>
            <NumberField id="invited" label={t.invitesSent} hint={t.invitesHint} value={invited} onChange={(v) => save(`dash-invited-${couple.slug}`, v, setInvited)} />
            <div className="mt-4">
              <NumberField id="capacity" label={t.capacity} hint={t.capacityHint} value={capacity} onChange={(v) => save(`dash-capacity-${couple.slug}`, v, setCapacity)} />
            </div>
          </section>
          <Timeline t={t} rows={ordered} locale={locale} />
          <ShareKit couple={couple} t={t} />
          <Export couple={couple} t={t} rows={ordered} />
        </aside>
      </div>
    </>
  );
}

function Stat({ label, value, unit, sub, tone }: { label: string; value: number | null; unit: string; sub?: string; tone: string }) {
  return (
    <div className={card}>
      <p className="text-sm font-medium text-stone-700">{label}</p>
      <p className={`mt-1 text-3xl font-semibold tabular-nums ${tone}`}>
        {value === null ? "–" : value}
        {value !== null && <span className="ml-1 text-sm font-normal text-stone-600">{unit}</span>}
      </p>
      {sub && <p className="mt-0.5 text-xs text-stone-600">{sub}</p>}
    </div>
  );
}

function NumberField({ id, label, hint, value, onChange }: { id: string; label: string; hint: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label htmlFor={`dash-${id}`} className="text-sm font-medium text-stone-900">
        {label}
      </label>
      <input
        id={`dash-${id}`}
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={`dash-${id}-hint`}
        className="mt-1 min-h-11 w-full rounded-lg border border-stone-300 px-3 tabular-nums"
      />
      <p id={`dash-${id}-hint`} className="mt-1 text-xs text-stone-600">
        {hint}
      </p>
    </div>
  );
}

// ─── Headcount, meals ────────────────────────────────────────────────────────

function Headcount({ t, summary, capacity }: { t: DashboardText; summary: Summary; capacity: number }) {
  if (!capacity) return null;
  const over = summary.attendingPeople - capacity;
  const attendingPct = Math.min(100, (summary.attendingPeople / capacity) * 100);
  const maybePct = Math.min(100 - attendingPct, (summary.maybePeople / capacity) * 100);
  return (
    <section data-section="headcount" className={card}>
      <h2 className={heading}>{t.headcount}</h2>
      <p className="mt-1 text-sm text-stone-700">{fill(t.headcountOf, { n: summary.attendingPeople, cap: capacity })}</p>
      <div className="mt-2 flex h-3 overflow-hidden rounded-full bg-stone-200" aria-hidden="true">
        <div className={over > 0 ? "bg-red-700" : "bg-emerald-700"} style={{ width: `${attendingPct}%` }} />
        <div className="bg-amber-400" style={{ width: `${maybePct}%` }} />
      </div>
      <p className={`mt-2 text-sm font-medium ${over > 0 ? "text-red-800" : "text-stone-800"}`} role={over > 0 ? "alert" : undefined}>
        {over > 0 ? fill(t.overCapacity, { n: over }) : fill(t.roomLeft, { n: -over })}
      </p>
      {summary.maybePeople > 0 && <p className="text-sm text-stone-700">{fill(t.maybeNote, { n: summary.maybePeople })}</p>}
    </section>
  );
}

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
      <span aria-live="polite" className="sr-only">
        {done ? t.copied : ""}
      </span>
    </button>
  );
}

function Meals({ couple, t, summary }: { couple: DashboardCouple; t: DashboardText; summary: Summary }) {
  const rows: [string, number][] = [
    [t.vegetarian, summary.meals.vegetarian],
    [t.nonVegetarian, summary.meals.non_vegetarian],
    [t.noPreference, summary.meals.no_preference],
  ];
  return (
    <section data-section="meals" className={card}>
      <h2 className={heading}>{t.meals}</h2>
      <dl className="mt-2 divide-y divide-stone-200">
        {rows.map(([label, n]) => (
          <div key={label} className="flex justify-between py-2">
            <dt className="text-stone-800">{label}</dt>
            <dd className="font-semibold tabular-nums">{n}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-xs text-stone-600">{t.mealsNote}</p>
      <div className="mt-3">
        <CopyButton text={catererText(couple.names, summary)} label={t.copyCaterer} t={t} />
      </div>
    </section>
  );
}

// ─── Replies and messages ────────────────────────────────────────────────────

const when = (iso: string, locale: Locale) =>
  new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Colombo",
  }).format(new Date(iso));

function Replies({ t, locale, rows, isNew }: { t: DashboardText; locale: Locale; rows: DashboardRow[]; isNew: (r: DashboardRow) => boolean }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const shown = filterRows(rows, filter, query);
  const tabs: [Filter, string][] = [
    ["all", t.all],
    ["attending", t.attending],
    ["maybe", t.maybe],
    ["not_attending", t.declined],
  ];
  const label = { attending: t.attending, maybe: t.maybe, not_attending: t.declined } as const;
  const tone = {
    attending: "bg-emerald-100 text-emerald-950",
    maybe: "bg-amber-100 text-amber-950",
    not_attending: "bg-stone-200 text-stone-900",
  } as const;

  return (
    <section data-section="replies" className={card}>
      <h2 className={heading}>{t.replies}</h2>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={t.replies}>
        {tabs.map(([key, text]) => (
          <button
            key={key}
            type="button"
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
            className={`min-h-11 rounded-full border px-4 text-sm font-semibold ${
              filter === key ? "border-emerald-900 bg-emerald-900 text-white" : "border-stone-300 bg-white text-stone-800 hover:bg-stone-100"
            }`}
          >
            {text}
          </button>
        ))}
      </div>
      <label className="mt-3 block">
        <span className="sr-only">{t.search}</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.search}
          className="min-h-11 w-full rounded-lg border border-stone-300 px-3"
        />
      </label>
      {shown.length === 0 ? (
        <p className="py-6 text-center text-stone-700">{t.noMatches}</p>
      ) : (
        <ul className="mt-3 divide-y divide-stone-200">
          {shown.map((row) => (
            <li key={row.id} className="py-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-stone-900">{row.guest_name}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${tone[row.attendance]}`}>{label[row.attendance]}</span>
                {isNew(row) && <span className="rounded-full bg-emerald-900 px-2 py-0.5 text-xs font-semibold text-white">{t.newMarker}</span>}
              </div>
              <p className="mt-1 text-sm text-stone-700">
                {row.attendance !== "not_attending" && (
                  <>
                    {row.party_size === 1 ? t.oneGuest : fill(t.guestCount, { n: row.party_size })}
                    {row.attendance === "attending" && row.meal_preference && row.meal_preference !== "no_preference" && (
                      <> · {row.meal_preference === "vegetarian" ? t.vegetarian : t.nonVegetarian}</>
                    )}
                    {" · "}
                  </>
                )}
                <time dateTime={row.submitted_at}>{when(row.submitted_at, locale)}</time>
              </p>
              {row.message && <p className="mt-1 text-stone-800">“{row.message}”</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Messages({ couple, t, rows }: { couple: DashboardCouple; t: DashboardText; rows: DashboardRow[] }) {
  const withMessage = rows.filter((r) => r.message);
  const text = withMessage.map((r) => `${r.guest_name}: ${r.message}`).join("\n\n");
  return (
    <section data-section="messages" className={card}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className={heading}>{t.messages}</h2>
        {withMessage.length > 0 && (
          <div className="flex gap-2 print:hidden">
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
            {withMessage.map((r) => (
              <li key={r.id}>
                <blockquote className="border-l-4 border-emerald-800 pl-3 text-lg leading-relaxed text-stone-900" style={{ fontFamily: "var(--font-lora), serif" }}>
                  {r.message}
                </blockquote>
                <p className="mt-1 pl-3 text-sm font-medium text-stone-700">{r.guest_name}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

// ─── Timeline, share, export ─────────────────────────────────────────────────

function Timeline({ t, rows, locale }: { t: DashboardText; rows: DashboardRow[]; locale: Locale }) {
  const days = repliesPerDay(rows);
  const max = Math.max(1, ...days.map((d) => d.count));
  const share = earlyReplyShare(rows);
  const fmt = (day: string) =>
    new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, { day: "numeric", month: "short", timeZone: "UTC" }).format(Date.parse(`${day}T00:00:00Z`));
  return (
    <section data-section="timeline" className={card}>
      <h2 className={heading}>{t.timeline}</h2>
      <div className="mt-3 flex h-24 items-end gap-1" role="img" aria-label={days.map((d) => `${fmt(d.day)}: ${d.count}`).join(", ")}>
        {days.map((d) => (
          <div key={d.day} className="flex-1 rounded-t bg-emerald-700" style={{ height: `${Math.max(4, (d.count / max) * 100)}%`, opacity: d.count ? 1 : 0.25 }} />
        ))}
      </div>
      <p className="mt-1 flex justify-between text-xs text-stone-600">
        <span>{fmt(days[0].day)}</span>
        <span>{fmt(days[days.length - 1].day)}</span>
      </p>
      {share !== null && <p className="mt-2 text-sm text-stone-700">{fill(t.earlyShare, { pct: Math.round(share * 100) })}</p>}
    </section>
  );
}

function ShareKit({ couple, t }: { couple: DashboardCouple; t: DashboardText }) {
  const [origin, setOrigin] = useState("");
  useEffect(() => {
    const id = window.setTimeout(() => setOrigin(window.location.origin), 0);
    return () => window.clearTimeout(id);
  }, []);
  const url = `${origin}/${couple.slug}`;
  const message = fill(t.shareMessage, { names: couple.names, url });
  return (
    <section data-section="share" className={card}>
      <h2 className={heading}>{t.share}</h2>
      <label htmlFor="dash-link" className="mt-2 block text-sm font-medium text-stone-900">
        {t.link}
      </label>
      <input id="dash-link" readOnly value={url} className="mt-1 min-h-11 w-full rounded-lg border border-stone-300 bg-stone-50 px-3 text-sm" />
      <div className="mt-3 flex flex-wrap gap-2">
        <CopyButton text={url} label={t.copyLink} t={t} />
        <a className={primary} href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">
          {t.whatsapp}
        </a>
      </div>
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
        <a className={button} href={`/rsvp/${couple.slug}/seating`}>
          {t.seating}
        </a>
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
        html[data-print="sheet"] [data-section="header"] { display: none !important; }
        body { background: #fff; }
      }
    `}</style>
  );
}
