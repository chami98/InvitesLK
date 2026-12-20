"use client";

import { headingStyle } from "@/components/ThemeWrapper";
import { useNow } from "@/components/useNow";
import { WeddingDate } from "@/components/WeddingDate";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { googleCalendarUrl } from "@/lib/calendar";
import { shareOnWhatsApp } from "@/lib/share";
import type { CoupleInvite, WeddingTheme } from "@/lib/data";
import type { EventStatus } from "@/lib/event";
import type { Dictionary } from "@/lib/i18n";
import { revealViewport } from "@/lib/motion";
import { motion } from "framer-motion";
import { CalendarHeart, CalendarPlus } from "lucide-react";

type CountdownTimerProps = {
  theme: WeddingTheme;
  templateId: number;
  couple: CoupleInvite;
  status: EventStatus;
  initialNow: number;
  inviteeName: string;
  t: Dictionary;
};

export function CountdownTimer({ theme, templateId, couple, status, initialNow, inviteeName, t }: CountdownTimerProps) {
  const isDark = [4, 8, 12, 14].includes(templateId);
  const accent = theme.colors.accentText;
  const now = useNow(initialNow, 1000);

  const minutesLeft = Math.max(0, Math.floor(((status.startsAt ?? now) - now) / 60_000));
  const units = [
    { value: Math.floor(minutesLeft / 1440), label: t.days },
    { value: Math.floor((minutesLeft % 1440) / 60), label: t.hours },
    { value: minutesLeft % 60, label: t.minutes },
  ];
  const copy = {
    upcoming: { badge: t.countingDown, title: t.untilTheBigDay },
    today: { badge: t.itsToday, title: t.todaysTheDay },
    past: { badge: t.withGratitude, title: t.thankYou },
  }[status.phase];
  const couplesNames = `${couple.partnerA} & ${couple.partnerB}`;
  const googleUrl = googleCalendarUrl(couple);
  const action =
    "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-xs font-semibold";

  return (
    <section
      id="countdown"
      aria-labelledby="countdown-heading"
      className="scroll-mt-24 border-t border-black/5 px-5 py-14 sm:px-10 sm:py-20"
      style={{ backgroundColor: isDark ? "rgba(255,255,255,0.03)" : `${accent}06` }}
    >
      <motion.div
        className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center"
        data-reveal
          initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={revealViewport}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <div
          className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.22em]"
          style={{ color: accent, backgroundColor: isDark ? "rgba(255,255,255,0.08)" : `${accent}18` }}
        >
          <CalendarHeart className="h-3.5 w-3.5" aria-hidden />
          {copy.badge}
        </div>

        <h2
          id="countdown-heading"
          className="text-balance text-3xl font-normal sm:text-4xl lg:text-5xl"
          style={headingStyle(theme)}
        >
          {copy.title}
        </h2>

        <div className="flex items-center gap-3">
          <span className="h-px w-10 sm:w-14" style={{ backgroundColor: `${accent}45` }} />
          <span className="text-xs" style={{ color: accent }}>✦</span>
          <span className="h-px w-10 sm:w-14" style={{ backgroundColor: `${accent}45` }} />
        </div>

        <p className="text-balance text-sm text-[color:var(--theme-muted)]">
          <WeddingDate date={couple.date} /> · {couple.venue}
        </p>

        <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
          {status.phase !== "past" && googleUrl ? (
            <>
              <a href={googleUrl} target="_blank" rel="noopener noreferrer" className={action} style={{ borderColor: accent }}>
                <CalendarPlus className="h-4 w-4" aria-hidden />
                Google Calendar
              </a>
              <a href={`/${couple.slug}/calendar.ics`} className={action} style={{ borderColor: accent }}>
                <CalendarPlus className="h-4 w-4" aria-hidden />
                Apple / Outlook
              </a>
            </>
          ) : null}
          <button
            type="button"
            onClick={() => shareOnWhatsApp(couplesNames, inviteeName)}
            className={action}
            style={{ borderColor: accent }}
          >
            <WhatsAppIcon size={16} />
            Share on WhatsApp
          </button>
        </div>

        {status.phase === "upcoming" && status.startsAt !== null ? (
          <div
            role="timer"
            aria-label={`${units[0].value} days, ${units[1].value} hours and ${units[2].value} minutes to go`}
            className="mt-7 grid w-full max-w-md grid-cols-3 gap-3 sm:gap-4"
          >
            {units.map(({ value, label }) => (
              <div
                key={label}
                aria-hidden
                className="flex flex-col items-center rounded-2xl border px-3 py-5 sm:py-6"
                style={{
                  backgroundColor: isDark ? "rgba(255,255,255,0.08)" : `${accent}12`,
                  borderColor: isDark ? "rgba(255,255,255,0.1)" : `${accent}28`,
                }}
              >
                <span className="text-4xl tabular-nums sm:text-5xl" style={headingStyle(theme)}>
                  {String(value).padStart(2, "0")}
                </span>
                <span className="mt-2 text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-[color:var(--theme-muted)]">
                  {label}
                </span>
              </div>
            ))}
          </div>
        ) : null}

        {status.phase === "today" ? (
          <p className="mt-6 text-balance text-xl">
            {`${couplesNames} are getting married today. We can’t wait to see you!`}
          </p>
        ) : null}

        {status.phase === "past" ? (
          <>
            <p className="mt-6 text-balance text-lg">
              {couplesNames} are married. Your presence and wishes meant the world.
            </p>
            <a
              href="#gallery"
              className="mt-3 inline-flex min-h-11 items-center rounded-full border px-6 text-xs font-semibold uppercase tracking-[0.2em]"
              style={{ borderColor: accent }}
            >
              See the photos
            </a>
          </>
        ) : null}
      </motion.div>
    </section>
  );
}
