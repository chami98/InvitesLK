"use client";

import { FloralCornerCluster, FloralSmallCorner, PALETTES } from "@/components/FloralSvg";
import { fontStack } from "@/components/ThemeWrapper";
import { enquiryLink } from "@/lib/business";
import type { WeddingTheme } from "@/lib/data";
import { initial } from "@/lib/i18n";
import Link from "next/link";
import { useState } from "react";

export const STYLES = ["Classic", "Floral", "Dark", "Minimal"] as const;
export type Style = (typeof STYLES)[number];

export type Design = {
  theme: WeddingTheme;
  partnerA: string;
  partnerB: string;
  date: string;
  href: string;
  styles: Style[];
  palette: keyof typeof PALETTES;
};

export function TemplateGallery({ designs }: { designs: Design[] }) {
  const [filter, setFilter] = useState<Style | "All">("All");
  const shown = designs.filter((d) => filter === "All" || d.styles.includes(filter));

  return (
    <>
      <div role="group" aria-label="Filter designs by style" className="flex flex-wrap justify-center gap-2">
        {(["All", ...STYLES] as const).map((style) => (
          <button
            key={style}
            type="button"
            aria-pressed={filter === style}
            onClick={() => setFilter(style)}
            className={`min-h-11 rounded-full border px-5 text-sm font-medium ${
              filter === style
                ? "border-white bg-white text-slate-900"
                : "border-slate-500 text-slate-200 hover:border-white"
            }`}
          >
            {style}
          </button>
        ))}
      </div>
      <p className="sr-only" role="status">{`${shown.length} designs shown`}</p>

      <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {shown.map((design) => (
          <DesignCard key={design.theme.templateId} {...design} />
        ))}
      </ul>
    </>
  );
}

/** A miniature of the real template: its background, envelope, seal, flowers and fonts. */
function DesignCard({ theme, partnerA, partnerB, date, href, palette }: Design) {
  const { colors, fonts, name } = theme;
  const border = colors.border ?? colors.accent;
  const surface = colors.surface ?? colors.background;
  const heading = fontStack(fonts.headingVar, "serif");
  const Corner = [1, 3, 5, 7, 14].includes(theme.templateId) ? FloralCornerCluster : FloralSmallCorner;
  const couple = `${partnerA} & ${partnerB}`;

  return (
    // content-visibility lets the browser skip rendering cards that are off screen.
    <li className="flex flex-col min-w-0 [contain-intrinsic-block-size:auto_27rem] [content-visibility:auto]">
      <div
        className="relative flex flex-1 flex-col items-center overflow-hidden rounded-2xl border px-5 pb-6 pt-5 text-center"
        style={{
          backgroundColor: colors.background,
          borderColor: border,
          color: colors.foreground,
          fontFamily: fontStack(fonts.bodyVar, "sans-serif"),
        }}
      >
        <div className="pointer-events-none absolute -right-4 -top-4">
          <Corner palette={PALETTES[palette]} size={76} />
        </div>
        <h3 className="text-xs font-semibold uppercase tracking-[0.22em]" style={{ color: colors.accentText }}>
          {name}
        </h3>

        <div aria-hidden className="relative mt-5 h-24 w-40 rounded-md shadow-lg" style={{ backgroundColor: surface, border: `1px solid ${border}` }}>
          <div
            className="absolute inset-x-0 top-0 h-[60%]"
            style={{ backgroundColor: border, opacity: 0.25, clipPath: "polygon(0 0, 100% 0, 50% 100%)" }}
          />
          <span
            className="absolute left-1/2 top-[58%] flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-[11px] font-semibold shadow-md"
            style={{ backgroundColor: colors.accentText, color: colors.onAccent, fontFamily: heading }}
          >
            {initial(partnerA)}
            {initial(partnerB)}
          </span>
        </div>

        <p className="mt-5 text-balance text-[1.6rem] leading-snug" style={{ fontFamily: heading }}>
          {couple}
        </p>
        <p className="mt-2 text-xs" style={{ color: colors.muted }}>
          {date}
        </p>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <Link
          href={href}
          prefetch={false}
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-slate-400 text-sm font-medium text-white hover:border-white"
          aria-label={`Preview the ${name} design`}
        >
          Preview
        </Link>
        <a
          href={enquiryLink(`Hello InvitesLK, I'd like to use the ${name} design for our wedding.`)}
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-white text-sm font-semibold text-slate-900 hover:bg-slate-200"
          aria-label={`Use this design: ${name}`}
        >
          Use this design
        </a>
      </div>
    </li>
  );
}
