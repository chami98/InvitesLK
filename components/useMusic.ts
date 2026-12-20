"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const TRACK_SRC = "/music/ordinary.mp3";
const TARGET_VOLUME = 0.5;
const CHOICE_KEY = "inviteslk:music";

/**
 * Background music that stays silent until the guest asks for it. The file is only fetched on the
 * first play, and the choice is remembered for the rest of the visit.
 */
export function useMusic() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const fadeRef = useRef<number | null>(null);
  const wantedRef = useRef(false);
  const [playing, setPlaying] = useState(false);

  const stopFade = () => {
    if (fadeRef.current) window.clearInterval(fadeRef.current);
    fadeRef.current = null;
  };

  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    wantedRef.current = true;
    if (!audio.getAttribute("src")) audio.src = TRACK_SRC;
    stopFade();
    audio.volume = 0;
    audio
      .play()
      .then(() => {
        fadeRef.current = window.setInterval(() => {
          audio.volume = Math.min(TARGET_VOLUME, audio.volume + 0.025);
          if (audio.volume >= TARGET_VOLUME) stopFade();
        }, 80);
      })
      .catch(() => {
        wantedRef.current = false;
      });
  }, []);

  const toggle = useCallback(() => {
    const next = audioRef.current?.paused ?? true;
    sessionStorage.setItem(CHOICE_KEY, next ? "on" : "off");
    if (next) play();
    else {
      wantedRef.current = false;
      audioRef.current?.pause();
    }
  }, [play]);

  /** Call from a tap: restarts music only for guests who already chose it this visit. */
  const resumeIfChosen = useCallback(() => {
    if (sessionStorage.getItem(CHOICE_KEY) === "on") play();
  }, [play]);

  useEffect(() => {
    const onVisibility = () => {
      const audio = audioRef.current;
      if (!audio) return;
      if (document.hidden) audio.pause();
      else if (wantedRef.current) audio.play().catch(() => {});
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      stopFade();
    };
  }, []);

  return {
    playing,
    toggle,
    resumeIfChosen,
    audioProps: {
      ref: audioRef,
      loop: true,
      preload: "none",
      onPlay: () => setPlaying(true),
      onPause: () => setPlaying(false),
    } as const,
  };
}
