"use client";

import { AgendaSection } from "@/components/AgendaSection";
import { EnvelopeIntro } from "@/components/EnvelopeIntro";
import { CountdownTimer } from "@/components/CountdownTimer";
import { GallerySection } from "@/components/GallerySection";
import { InviteChrome } from "@/components/InviteChrome";
import { RSVPModal } from "@/components/RSVPModal";
import { ThemeWrapper } from "@/components/ThemeWrapper";
import { VenueMapSection } from "@/components/VenueMapSection";
import {
  WeddingLoadBackdrop,
  weddingSectionVariants,
  weddingStaggerContainer,
} from "@/components/WeddingPageLoad";
import { InvitationLayout } from "@/components/templates/InvitationLayout";
import { useMusic } from "@/components/useMusic";
import { useNow } from "@/components/useNow";
import { usePrefersReducedMotion } from "@/components/usePrefersReducedMotion";
import type { CoupleInvite, WeddingTheme } from "@/lib/data";
import { DEFAULT_MAX_GUESTS, getEventStatus } from "@/lib/event";
import { getDictionary, type Locale } from "@/lib/i18n";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useRef, useState } from "react";

type InvitationClientProps = {
  couple: CoupleInvite;
  theme: WeddingTheme;
  inviteeName: string;
  /** Server time, so the first client render agrees with the HTML. */
  initialNow: number;
  locale: Locale;
};

export function InvitationClient({
  couple,
  theme,
  inviteeName,
  initialNow,
  locale,
}: InvitationClientProps) {
  const t = getDictionary(locale);
  const [rsvpOpen, setRsvpOpen] = useState(false);
  const triggerRef = useRef<HTMLElement | null>(null);
  const openRsvp = useCallback((e: React.MouseEvent<HTMLElement>) => {
    triggerRef.current = e.currentTarget;
    setRsvpOpen(true);
  }, []);
  const closeRsvp = useCallback(() => {
    setRsvpOpen(false);
    // Safari does not focus buttons on click, so restore focus explicitly.
    requestAnimationFrame(() => triggerRef.current?.focus());
  }, []);
  const event = getEventStatus(couple, useNow(initialNow));
  const past = event.phase === "past";
  const surface = theme.colors.surface ?? theme.colors.background;
  const reducedMotion = usePrefersReducedMotion();
  const [envelopeTapped, setEnvelopeOpened] = useState(false);
  // With reduced motion there is no envelope: the card is shown straight away.
  const envelopeOpened = envelopeTapped || reducedMotion;
  const gallery = (
    <motion.div
      data-reveal
      variants={weddingSectionVariants}
      // Behind the envelope nobody can see the photos, so don't download them yet.
      className={`w-full ${envelopeOpened ? "" : "[content-visibility:hidden]"}`}
    >
      <GallerySection theme={theme} templateId={couple.templateId} couple={couple} past={past} />
    </motion.div>
  );
  const handleEnvelopeOpened = useCallback(() => setEnvelopeOpened(true), []);
  const music = useMusic();

  return (
    <>
      <ThemeWrapper theme={theme} lang={locale}>
        <div inert={!envelopeOpened}>
        {envelopeOpened ? (
          <WeddingLoadBackdrop
            accent={theme.colors.accent}
            reducedMotion={reducedMotion}
          />
        ) : null}
        <motion.main
          id="main"
          className="relative z-[1] pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-0"
          variants={weddingStaggerContainer}
          initial="hidden"
          animate={envelopeOpened ? "show" : "hidden"}
        >
          <motion.div data-reveal variants={weddingSectionVariants} className="w-full">
            <InvitationLayout
              locale={locale}
              templateId={couple.templateId}
              theme={theme}
              couple={couple}
              inviteeName={inviteeName || t.dearGuest}
              onOpenRSVP={openRsvp}
            />
          </motion.div>
          <motion.div data-reveal variants={weddingSectionVariants} className="w-full">
            <CountdownTimer
              theme={theme}
              templateId={couple.templateId}
              couple={couple}
              status={event}
              initialNow={initialNow}
              inviteeName={inviteeName}
              t={t}
            />
          </motion.div>
          {past ? gallery : null}
          <motion.div data-reveal variants={weddingSectionVariants} className="w-full">
            <AgendaSection
              theme={theme}
              templateId={couple.templateId}
              couple={couple}
              phase={event.phase}
            />
          </motion.div>
          <motion.div data-reveal variants={weddingSectionVariants} className="w-full">
            <VenueMapSection theme={theme} templateId={couple.templateId} couple={couple} />
          </motion.div>
          {past ? null : gallery}
        </motion.main>
        <InviteChrome
          accentColor={theme.colors.accentText}
          onAccentColor={theme.colors.onAccent}
          surfaceColor={surface}
          foreground={theme.colors.foreground}
          coupleLabel={`${couple.partnerA} & ${couple.partnerB}`}
          inviteeName={inviteeName}
          onRSVP={openRsvp}
          musicPlaying={music.playing}
          onToggleMusic={music.toggle}
        />
        </div>
        <RSVPModal
          open={rsvpOpen}
          onClose={closeRsvp}
          accentColor={theme.colors.accentText}
          foreground={theme.colors.foreground}
          surface={theme.colors.surface}
          inviteeName={inviteeName}
          coupleSlug={couple.slug}
          coupleLabel={`${couple.partnerA} & ${couple.partnerB}`}
          maxGuests={couple.maxGuests ?? DEFAULT_MAX_GUESTS}
          event={event}
        />
      </ThemeWrapper>
      <AnimatePresence>
        {envelopeOpened ? null : (
          <EnvelopeIntro
            key="envelope"
            locale={locale}
            theme={theme}
            partnerA={couple.partnerA}
            partnerB={couple.partnerB}
            inviteeName={inviteeName}
            onOpenStart={music.resumeIfChosen}
            onOpened={handleEnvelopeOpened}
          />
        )}
      </AnimatePresence>
      <audio {...music.audioProps} />
    </>
  );
}
