"use client";

import { MapPin } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type VenueMapProps = { venue: string; embedUrl: string; mapsLink: string };

/**
 * Google Maps embed that loads as it approaches the screen, with a skeleton until it is ready.
 * A tap-to-open card stays underneath, so a blocked or slow embed is never a blank box.
 */
export function VenueMap({ venue, embedUrl, mapsLink }: VenueMapProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [state, setState] = useState<"loading" | "ready" | "slow">("loading");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "400px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!near || state !== "loading") return;
    const t = window.setTimeout(() => setState("slow"), 8000);
    return () => window.clearTimeout(t);
  }, [near, state]);

  return (
    <div ref={ref} className="relative h-72 w-full sm:h-96">
      <a
        href={mapsLink}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={state === "ready" ? -1 : 0}
        className={`absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/5 px-6 text-center ${
          state === "loading" ? "animate-pulse motion-reduce:animate-none" : ""
        }`}
      >
        <MapPin className="h-7 w-7" aria-hidden />
        <span className="text-sm font-medium">{venue}</span>
        <span className="text-xs underline underline-offset-4">
          {state === "loading" ? "Loading map… tap to open in Google Maps" : "Tap to open in Google Maps"}
        </span>
      </a>
      {near ? (
        <iframe
          title={`Map of ${venue}`}
          src={embedUrl}
          onLoad={() => setState("ready")}
          className={`absolute inset-0 h-full w-full border-0 transition-opacity duration-500 ${
            state === "ready" ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : null}
    </div>
  );
}
