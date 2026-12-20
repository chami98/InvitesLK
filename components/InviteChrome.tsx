"use client";

import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { shareOnWhatsApp } from "@/lib/share";
import { ArrowUp, CalendarClock, Heart, Images, Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";

type InviteChromeProps = {
  accentColor: string;
  onAccentColor: string;
  surfaceColor: string;
  foreground: string;
  coupleLabel: string;
  inviteeName: string;
  onRSVP: (e: React.MouseEvent<HTMLElement>) => void;
  musicPlaying: boolean;
  onToggleMusic: () => void;
};

const scrollToId = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

/**
 * All floating controls, laid out in one place. Phones get a single bottom bar; larger screens get
 * music top-right. "Back to top" only appears once the invitation card (and its RSVP button) has
 * scrolled away, so it can never sit on top of it.
 */
export function InviteChrome({
  accentColor,
  onAccentColor,
  surfaceColor,
  foreground,
  coupleLabel,
  inviteeName,
  onRSVP,
  musicPlaying,
  onToggleMusic,
}: InviteChromeProps) {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const hero = document.querySelector("#main > div");
      setShowScrollTop(!!hero && hero.getBoundingClientRect().bottom < 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const MusicIcon = musicPlaying ? Pause : Play;
  const musicLabel = musicPlaying ? "Pause music" : "Play music";
  const navButton =
    "inline-flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-xl border px-1 py-2 text-[11px] font-medium leading-tight";
  const outlined = { borderColor: `${foreground}33` };

  return (
    <>
      <a
        href="#main"
        className="sr-only rounded-full bg-white text-sm font-medium text-neutral-900 shadow-lg ring-1 ring-black/10 focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:px-4 focus:py-3"
      >
        Skip to invitation
      </a>

      <nav
        aria-label="Invitation actions"
        className="fixed inset-x-0 bottom-0 z-50 border-t px-[max(0.5rem,env(safe-area-inset-left))] pt-2 shadow-[0_-8px_30px_rgba(0,0,0,0.08)] md:hidden"
        style={{
          backgroundColor: surfaceColor,
          color: foreground,
          borderColor: `${foreground}22`,
          paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))",
        }}
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 gap-1.5">
          <button type="button" onClick={() => scrollToId("agenda")} className={navButton} style={outlined}>
            <CalendarClock className="h-4 w-4" aria-hidden />
            Agenda
          </button>
          <button type="button" onClick={() => scrollToId("gallery")} className={navButton} style={outlined}>
            <Images className="h-4 w-4" aria-hidden />
            Photos
          </button>
          <button
            type="button"
            onClick={() => shareOnWhatsApp(coupleLabel, inviteeName)}
            className={navButton}
            style={outlined}
          >
            <WhatsAppIcon size={16} />
            Share
          </button>
          <button
            type="button"
            onClick={onToggleMusic}
            aria-pressed={musicPlaying}
            aria-label={musicLabel}
            className={navButton}
            style={outlined}
          >
            <MusicIcon className="h-4 w-4" aria-hidden />
            {musicPlaying ? "Pause" : "Music"}
          </button>
          <button
            type="button"
            onClick={onRSVP}
            className={`${navButton} border-transparent font-semibold`}
            style={{ backgroundColor: accentColor, color: onAccentColor }}
          >
            <Heart className="h-4 w-4" aria-hidden />
            RSVP
          </button>
        </div>
      </nav>

      <button
        type="button"
        onClick={onToggleMusic}
        aria-pressed={musicPlaying}
        className="fixed right-[max(1rem,env(safe-area-inset-right))] top-[max(1rem,env(safe-area-inset-top))] z-50 hidden min-h-11 items-center gap-2 rounded-full border border-black/10 bg-white px-4 text-xs font-semibold text-neutral-800 shadow-lg md:flex"
      >
        <MusicIcon className="h-4 w-4" aria-hidden />
        {musicLabel}
      </button>

      {showScrollTop ? (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-50 flex h-11 w-11 items-center justify-center rounded-full border border-black/10 bg-white text-neutral-800 shadow-lg md:bottom-8"
          aria-label="Back to top"
        >
          <ArrowUp className="h-5 w-5" aria-hidden />
        </button>
      ) : null}
    </>
  );
}
