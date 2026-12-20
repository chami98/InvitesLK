/**
 * One entry per template: page, card, decoration slots and content blocks.
 * Colours and fonts come from the theme in lib/data.ts.
 */
import {
  FloralCornerCluster,
  FloralDivider,
  FloralGarland,
  FloralSmallCorner,
  FloralWreath,
  GeometricFloralFrame,
  PALETTES,
  type FloralPalette,
} from "@/components/FloralSvg";
import { headingStyle } from "@/components/ThemeWrapper";
import { getHostCopy } from "@/lib/copy";
import type { CoupleInvite, WeddingTheme } from "@/lib/data";
import { initial } from "@/lib/i18n";
import type { ReactNode } from "react";
import { Details, GuestName, Names, Ornament, RsvpButton, Say, type Design } from "./InvitationLayout";
import { NamesFrame } from "./NamesFrame";
import { CherryBlossomBranch, FiligreeCorner } from "./ornaments";

type Colors = WeddingTheme["colors"];

/** A decoration pinned to a corner. It never takes pointer events. */
function Pin({ at, turn, children }: { at: string; turn?: string; children: ReactNode }) {
  return (
    <div className={`pointer-events-none absolute ${at}`} style={turn ? { transform: turn } : undefined}>
      {children}
    </div>
  );
}

/** Lets a fixed-size flower drawing scale down to the slot width. */
const FLUID = "[&>svg]:h-auto [&>svg]:w-full";

const cluster = (palette: FloralPalette, size: number) => <FloralCornerCluster palette={palette} size={size} />;
const bloom = (palette: FloralPalette, size: number) => <FloralSmallCorner palette={palette} size={size} />;

function Eyebrow({ color, className, children }: { color: string; className: string; children: ReactNode }) {
  return (
    <p className={`uppercase ${className}`} style={{ color }}>
      {children}
    </p>
  );
}

const centred = (palette: FloralPalette, width: number, height: number, className: string) => (
  <div className={`flex justify-center ${className}`}>
    <FloralDivider palette={palette} width={width} height={height} />
  </div>
);

const invitationTitle = <Say en="Wedding Invitation" k="weddingInvitation" />;
const cordially = <Say en="You are cordially invited," k="cordiallyInvited" />;

/** "You are cordially invited," with the guest's name underneath. */
function Greeting({ c, lead, nameClass, nameColor, leadClass = "mt-5 text-sm", heading }: {
  c: Colors;
  lead: ReactNode;
  nameClass: string;
  nameColor: string;
  leadClass?: string;
  heading?: boolean;
}) {
  return (
    <>
      <p className={leadClass} style={{ color: c.muted }}>{lead}</p>
      <GuestName className={nameClass} color={nameColor} heading={heading} />
    </>
  );
}

/** "You are cordially invited, Name" as one italic sentence. */
const inlineGreeting = (c: Colors) => (
  <p className="text-sm italic" style={{ color: c.muted }}>
    {cordially} <GuestName as="span" color={c.foreground} heading={false} />
  </p>
);

export const DESIGNS: Record<number, (c: Colors, couple: CoupleInvite, theme: WeddingTheme) => Design> = {
  // Classic: double gold border, burgundy corner roses.
  1: (c) => {
    const border = c.border ?? c.accent;
    return {
      page: { className: "relative flex min-h-dvh items-center justify-center px-4 pb-10 pt-28 sm:px-8 sm:py-16" },
      card: { className: "relative w-full max-w-[26rem] overflow-visible", style: { backgroundColor: "#fffefb" } },
      frame: (
        <>
          <div className="absolute inset-0 border-4 border-double" style={{ borderColor: border }} />
          <div className="absolute inset-[10px] border" style={{ borderColor: `${border}80` }} />
          <Pin at={`-right-8 -top-8 z-10 w-[105px] sm:w-[180px] ${FLUID}`}>{cluster(PALETTES.burgundy, 200)}</Pin>
          <Pin at={`-bottom-8 -left-8 z-10 w-[105px] sm:w-[160px] ${FLUID}`} turn="rotate(180deg)">{cluster(PALETTES.burgundy, 160)}</Pin>
        </>
      ),
      body: "relative z-[1] px-10 pb-14 pt-24 text-center sm:px-12 sm:pt-16",
      blocks: [
        <Eyebrow key="e" color={c.muted} className="text-[0.62rem] tracking-[0.35em]">{invitationTitle}</Eyebrow>,
        <Ornament key="o" className="mt-3 gap-2" line="w-8" symbol="✦" symbolClass="text-xs" color={border} lineColor={`${border}60`} />,
        <Greeting key="g" c={c} lead={cordially} nameColor={c.accentText} nameClass="mt-1 text-3xl font-normal sm:text-4xl" />,
        <div key="n" className="mx-auto mt-8 border-b border-t py-8" style={{ borderColor: `${border}50` }}>
          <Eyebrow color={c.muted} className="text-[0.68rem] tracking-[0.25em]"><Say en="Together with their families" k="togetherWithFamilies" /></Eyebrow>
          <Eyebrow color={c.muted} className="mt-2 text-[0.8rem] tracking-[0.18em]">request the honour of your presence</Eyebrow>
          <Eyebrow color={c.muted} className="mt-1 text-[0.8rem] tracking-[0.18em]">at the marriage of</Eyebrow>
          <Names className="mt-6" name="text-[2.8rem] font-normal leading-none sm:text-[3.2rem]" separator={<Say en="and" k="and" />} separatorClass="mt-2 block text-xs uppercase tracking-[0.4em] [&+*]:mt-2" separatorColor={c.accentText} />
        </div>,
        <Details key="d" className="mt-7 space-y-3" iconColor={border} />,
        { className: "mt-9", content: <RsvpButton className="border-2 px-10 py-2.5 text-xs tracking-[0.3em] hover:opacity-80" style={{ borderColor: border, color: c.foreground }} /> },
      ],
    };
  },

  // Modern: white card, thick border, peonies at all four corners.
  2: (c, couple) => {
    const border = c.border ?? c.accent;
    const host = getHostCopy(couple);
    const p = PALETTES.blushPink;
    return {
      page: { className: "relative flex min-h-dvh items-center justify-center px-4 pb-10 pt-24 sm:px-8 sm:py-16" },
      card: { className: "relative w-full max-w-[25rem]", style: { backgroundColor: "#ffffff" } },
      frame: (
        <>
          <div className="absolute inset-0 border-[6px]" style={{ borderColor: border }} />
          <Pin at="-right-4 -top-4 z-10">{bloom(p, 110)}</Pin>
          <Pin at="-bottom-4 -left-4 z-10" turn="rotate(180deg)">{bloom(p, 110)}</Pin>
          <Pin at="-left-4 -top-4 z-10" turn="scaleX(-1)">{bloom(p, 100)}</Pin>
          <Pin at="-bottom-4 -right-4 z-10" turn="scaleY(-1)">{bloom(p, 100)}</Pin>
        </>
      ),
      body: "relative z-[1] px-10 pb-12 pt-14 text-center sm:px-12",
      blocks: [
        <Eyebrow key="e" color={c.muted} className="text-[0.62rem] tracking-[0.32em]">{invitationTitle}</Eyebrow>,
        <p key="h" className="mt-6 text-sm leading-relaxed" style={{ color: c.muted }}>
          {host.hosts}<br />{host.request}<br />{host.occasion}
        </p>,
        <Names key="n" className="mt-6" name="text-[3rem] font-normal leading-none sm:text-[3.4rem]" separator={<Say en="and" k="and" />} separatorClass="mt-2 block text-sm uppercase tracking-[0.3em] [&+*]:mt-2" separatorColor={c.muted} />,
        <div key="d" className="mx-auto mt-8 border-b border-t py-6" style={{ borderColor: `${border}40` }}>
          <Details className="space-y-3" iconColor={border} />
        </div>,
        <div key="g" className="mt-6">{inlineGreeting(c)}</div>,
        { className: "mt-8", content: <RsvpButton className="rounded-none border px-10 py-2.5 text-xs tracking-[0.28em] hover:opacity-80" style={{ borderColor: border, color: c.foreground }} /> },
      ],
    };
  },

  // Floral: names inside a wreath, deep pinks.
  3: (c) => {
    const p = PALETTES.deepPink;
    return {
      page: { className: "relative flex min-h-dvh items-center justify-center px-4 pb-12 pt-20 sm:px-8 sm:py-20" },
      card: { className: "relative flex w-full max-w-sm flex-col items-center text-center" },
      body: "relative z-[1] w-full px-6 py-2 sm:px-10",
      blocks: [
        <Eyebrow key="e" color={c.muted} className="text-[0.6rem] tracking-[0.4em]">{invitationTitle}</Eyebrow>,
        <Greeting key="g" c={c} lead={cordially} nameColor={c.accentText} nameClass="mt-1 text-3xl font-normal sm:text-4xl" />,
        centred(p, 200, 40, "mt-5"),
        <div key="n">
          <Eyebrow color={c.muted} className="mt-2 text-xs tracking-[0.22em]">The marriage of</Eyebrow>
          <NamesFrame decoration={<FloralWreath palette={p} size={340} gapDeg={110} />}>
            <Names name="text-[2.3rem] font-normal leading-none sm:text-[2.6rem]" separator="&" separatorClass="mt-1 block text-xl [&+*]:mt-1" separatorColor={c.accentText} />
          </NamesFrame>
        </div>,
        centred(p, 200, 40, "mt-5"),
        <Details key="d" className="mt-3 space-y-2.5" iconColor={c.accentText} />,
        { className: "mt-8", content: <RsvpButton className="rounded-full px-10 py-2.5 text-xs tracking-[0.28em] shadow-md hover:opacity-90" style={{ backgroundColor: c.accentText, color: c.onAccent }} /> },
      ],
    };
  },

  // Art Deco: geometric gold frame with cream roses.
  4: (c) => {
    const gold = c.border ?? c.accent;
    return {
      page: { className: "relative flex min-h-dvh items-center justify-center overflow-hidden px-4 pb-12 pt-20 sm:px-8 sm:py-16" },
      card: { className: "relative z-[1] w-full max-w-[440px] py-6 text-center" },
      blocks: [
        <Ornament key="e" className="gap-3" line="w-8 opacity-50" symbol="Invitation" symbolClass="text-[0.68rem] uppercase tracking-[0.45em]" color={gold} lineColor={gold} />,
        <Greeting key="g" c={c} lead={cordially} leadClass="mt-8 text-sm" nameColor={gold} nameClass="mt-1 text-2xl sm:text-3xl" />,
        <NamesFrame key="n" className="mt-4 aspect-[440/520] w-[min(92vw,440px)]" decoration={<GeometricFloralFrame accent={gold} palette={PALETTES.creamGold} width={440} height={520} />}>
          <div className="w-[min(54vw,240px)]">
            <Eyebrow color={c.muted} className="text-[0.65rem] tracking-[0.3em]">Celebrating the marriage of</Eyebrow>
            <Names className="mt-4" name="text-[2.3rem] font-normal uppercase tracking-wider sm:text-[2.8rem]" separator="✦" separatorClass="mt-1 block text-sm [&+*]:mt-1" separatorColor={gold} />
          </div>
        </NamesFrame>,
        <Details key="d" variant="labelled" labels={["Date", "Venue"]} className="mt-8 grid gap-4 sm:grid-cols-2" item="flex items-start gap-2 border-l-2 pl-3" itemStyle={{ borderColor: `${gold}70` }} icon="mt-0.5 h-4 w-4 shrink-0" iconColor={gold} align="text-left" label="text-[0.6rem] uppercase tracking-[0.25em]" labelColor={c.muted} text="mt-0.5 text-xs" />,
        { className: "mt-10", content: <RsvpButton className="border-2 px-12 py-3 text-xs tracking-[0.35em] hover:bg-white/5" style={{ borderColor: gold, color: c.foreground }} /> },
      ],
    };
  },

  // Rustic: warm paper card, terracotta roses.
  5: (c) => {
    const border = c.border ?? c.accent;
    const p = PALETTES.terracotta;
    return {
      page: {
        className: "relative flex min-h-dvh items-center justify-center px-4 pb-10 pt-28 sm:px-8 sm:py-16",
        style: {
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Cg fill='%23c49a6c' fill-opacity='0.07'%3E%3Cpath d='M0 20h40v1H0zM20 0v40h1V0z'/%3E%3C/g%3E%3C/svg%3E\")",
        },
      },
      card: { className: "relative w-full max-w-[25rem] rounded-sm shadow-lg", style: { backgroundColor: c.surface ?? "#fef3c7" } },
      frame: (
        <>
          <div className="absolute inset-0 rounded-sm border-2" style={{ borderColor: `${border}50` }} />
          <div className="absolute inset-[8px] rounded-sm border" style={{ borderColor: `${border}30` }} />
          <Pin at={`-right-6 -top-6 z-10 w-[115px] sm:w-[170px] ${FLUID}`}>{cluster(p, 170)}</Pin>
          <Pin at={`-bottom-6 -left-6 z-10 w-[100px] sm:w-[140px] ${FLUID}`} turn="rotate(180deg)">{cluster(p, 140)}</Pin>
        </>
      ),
      body: "relative z-[1] px-10 pb-12 pt-24 text-center sm:px-12 sm:pt-16",
      blocks: [
        <Eyebrow key="e" color={c.muted} className="text-[0.6rem] tracking-[0.38em]">{invitationTitle}</Eyebrow>,
        centred(p, 180, 38, "mt-3"),
        <div key="n">
          <p className="mt-2 text-sm" style={{ color: c.muted }}>join us for the wedding of</p>
          <Names className="mt-5" name="text-[2.8rem] font-normal leading-none sm:text-[3.2rem]" separator="&" separatorClass="mt-2 block text-2xl [&+*]:mt-2" separatorColor={c.accentText} />
        </div>,
        centred(p, 180, 38, "mt-3"),
        <div key="g" className="mt-3">{inlineGreeting(c)}</div>,
        <Details key="d" className="mx-auto mt-6 space-y-3 rounded-sm border p-5" style={{ borderColor: `${border}30`, backgroundColor: "rgba(255,255,255,0.45)" }} row="" icon="h-4 w-4" iconColor={c.accentText} />,
        { className: "mt-8", content: <RsvpButton className="rounded-md border-2 px-9 py-2.5 text-xs tracking-[0.28em] hover:opacity-80" style={{ borderColor: border, color: c.foreground }} /> },
      ],
    };
  },

  // Ocean: white card, sky-blue border, coral corner flowers.
  6: (c) => {
    const border = c.border ?? c.accent;
    const p = PALETTES.coral;
    return {
      page: { className: "relative flex min-h-dvh items-center justify-center px-4 pb-10 pt-28 sm:px-8 sm:py-16" },
      backdrop: <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-sky-200/30 to-transparent" />,
      card: { className: "relative z-[1] w-full max-w-[26rem] rounded-2xl shadow-lg backdrop-blur-sm", style: { backgroundColor: "rgba(255,255,255,0.92)" } },
      frame: (
        <>
          <div className="absolute inset-0 rounded-2xl border-2" style={{ borderColor: `${border}80` }} />
          <Pin at="-right-5 -top-5 z-10">{bloom(p, 105)}</Pin>
          <Pin at="-bottom-5 -left-5 z-10" turn="rotate(180deg)">{bloom(p, 105)}</Pin>
          <Pin at="-left-5 -top-5 z-10" turn="scaleX(-1)">{bloom(p, 90)}</Pin>
        </>
      ),
      body: "relative z-[1] px-10 pb-12 pt-12 text-center sm:px-12",
      blocks: [
        <div key="e">
          <Eyebrow color={c.muted} className="text-[0.6rem] tracking-[0.38em]">Save the Date</Eyebrow>
          <Eyebrow color={c.muted} className="mt-0.5 text-[0.6rem] tracking-[0.38em]">{invitationTitle}</Eyebrow>
        </div>,
        <Greeting key="g" c={c} lead={cordially} leadClass="mt-7 text-sm leading-relaxed" nameColor={c.accentText} nameClass="mt-1 text-3xl font-semibold sm:text-4xl" />,
        centred(p, 220, 40, "mt-5"),
        <div key="n">
          <Eyebrow color={c.muted} className="text-xs tracking-[0.22em]">to the wedding of</Eyebrow>
          <Names
            className="mt-5 flex flex-col items-center"
            name="text-[2.8rem] font-light leading-none tracking-wide sm:text-[3.2rem]"
            separatorClass="my-2 flex w-full items-center gap-3"
            separator={
              <>
                <span className="h-px flex-1 opacity-40" style={{ backgroundColor: c.border }} />
                <span className="text-3xl italic leading-none" style={{ color: c.accentText, fontFamily: "Georgia, serif" }}>&amp;</span>
                <span className="h-px flex-1 opacity-40" style={{ backgroundColor: c.border }} />
              </>
            }
          />
        </div>,
        <Details key="d" className="mx-auto mt-7 space-y-3 rounded-xl border p-5" style={{ borderColor: `${border}35`, backgroundColor: `${c.background}99` }} row="" icon="h-4 w-4" iconColor={border} />,
        { className: "mt-8", content: <RsvpButton className="rounded-xl px-9 py-2.5 text-xs font-semibold tracking-[0.25em] shadow-md hover:brightness-110" style={{ backgroundColor: c.accentText, color: c.onAccent }} /> },
      ],
    };
  },

  // Sunset: warm cream card, coral and orange corner roses.
  7: (c) => {
    const border = c.border ?? c.accent;
    const p = PALETTES.terracotta;
    return {
      page: { className: "relative flex min-h-dvh items-center justify-center px-4 pb-10 pt-28 sm:px-8 sm:py-16" },
      backdrop: (
        <div className="pointer-events-none absolute right-0 top-0 h-64 w-64 rounded-full opacity-30 blur-3xl" style={{ background: `linear-gradient(135deg, ${c.accent}, #fbbf24)` }} />
      ),
      card: { className: "relative z-[1] w-full max-w-[25rem] overflow-visible shadow-xl", style: { backgroundColor: c.surface ?? "#fff7ed" } },
      frame: (
        <>
          <div className="absolute inset-0 border-2" style={{ borderColor: `${border}55` }} />
          <Pin at={`-right-8 -top-8 z-10 w-[105px] sm:w-[170px] ${FLUID}`}>{cluster(p, 180)}</Pin>
          <Pin at={`-bottom-8 -left-8 z-10 w-[105px] sm:w-[145px] ${FLUID}`} turn="rotate(180deg)">{cluster(p, 145)}</Pin>
        </>
      ),
      body: "relative z-[1] px-10 pb-12 pt-24 text-center sm:px-12 sm:pt-16",
      blocks: [
        <Eyebrow key="e" color={c.muted} className="text-[0.6rem] tracking-[0.38em]">{invitationTitle}</Eyebrow>,
        <Greeting key="g" c={c} lead={<Say en="With love, you are invited" k="cordiallyInvited" />} leadClass="mt-6 text-sm" nameColor={c.accentText} nameClass="mt-1 text-3xl font-semibold sm:text-4xl" />,
        centred(p, 200, 40, "mt-5"),
        <div key="n" className="rounded-2xl px-6 py-7" style={{ background: `linear-gradient(135deg, ${c.accent}12, ${c.surface ?? c.background}cc)` }}>
          <Eyebrow color={c.muted} className="text-[0.65rem] tracking-[0.22em]">With love</Eyebrow>
          <Names className="mt-3" name="text-[2.8rem] font-medium leading-none sm:text-[3.2rem]" separator="&" separatorClass="mt-2 block text-2xl [&+*]:mt-2" separatorColor={c.accentText} />
        </div>,
        <Details key="d" variant="tiles" tile={`${c.accent}20`} className="mt-6 space-y-3" iconColor={c.accentText} />,
        { className: "mt-9", content: <RsvpButton className="w-full rounded-2xl py-3 text-xs font-semibold tracking-[0.25em] shadow-lg hover:brightness-105 sm:w-auto sm:px-12" style={{ backgroundColor: c.accentText, color: c.onAccent }} /> },
      ],
    };
  },

  // Royal: dark backdrop, monogram, lavender garland along the bottom.
  8: (c, couple, theme) => {
    const accent = c.accent;
    const p = PALETTES.lavender;
    return {
      page: { className: "relative flex min-h-dvh flex-col items-center px-4 pb-52 pt-20 sm:px-8 sm:pb-56 sm:pt-14" },
      backdrop: (
        <>
          <Pin at={`left-2 top-2 z-10 w-[72px] sm:w-[130px] ${FLUID}`}>{cluster(p, 130)}</Pin>
          <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-0 flex justify-center overflow-hidden">
            <FloralGarland palette={p} width={640} size={170} />
          </div>
        </>
      ),
      card: { className: "relative z-[1] mx-auto w-full max-w-[26rem] flex-1 rounded-[2rem] border shadow-2xl backdrop-blur-sm", style: { borderColor: `${accent}35`, backgroundColor: `${c.surface ?? c.background}cc` } },
      body: "px-10 pb-12 pt-12 text-center sm:px-12",
      blocks: [
        <div key="m" className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-2" style={{ borderColor: accent, backgroundColor: `${accent}15` }}>
          <span className="text-xl font-normal" style={{ ...headingStyle(theme), color: accent }}>
            {initial(couple.partnerA)}{initial(couple.partnerB)}
          </span>
        </div>,
        <Eyebrow key="e" color={c.muted} className="mt-5 text-[0.6rem] tracking-[0.45em]"><Say en="Formal Invitation" k="weddingInvitation" /></Eyebrow>,
        <Greeting key="g" c={c} lead={cordially} leadClass="mt-8 text-sm" nameColor={accent} nameClass="mt-1 text-3xl font-normal sm:text-4xl" />,
        <div key="n" className="mx-auto mt-10 border-b border-t py-10" style={{ borderColor: `${accent}30` }}>
          <Eyebrow color={c.muted} className="text-[0.65rem] tracking-[0.3em]">The marriage of</Eyebrow>
          <Names className="mt-5" name="text-[2.8rem] font-light sm:text-[3.2rem]" separator="&" separatorClass="my-2 block text-2xl" separatorColor={accent} />
        </div>,
        <Details key="d" variant="stacked" className="mt-7 grid gap-5 sm:grid-cols-2" iconColor={accent} />,
        { className: "mt-10", content: <RsvpButton className="rounded-full border px-10 py-2.5 text-xs tracking-[0.3em] hover:bg-white/10" style={{ borderColor: accent, color: accent }} /> },
      ],
    };
  },

  // Minimal Luxe: clean white card, one corner bloom, editorial.
  9: (c) => {
    const border = c.border ?? c.accent;
    const p = PALETTES.blushPink;
    return {
      page: { className: "relative flex min-h-dvh items-center justify-center px-4 pb-10 pt-24 sm:px-8 sm:py-16" },
      card: { className: "relative w-full max-w-[26rem] shadow-sm", style: { backgroundColor: "#ffffff" } },
      frame: (
        <>
          <div className="absolute inset-0 border" style={{ borderColor: `${border}50` }} />
          <Pin at="-right-5 -top-5 z-10">{bloom(p, 105)}</Pin>
          <Pin at="-bottom-4 -left-4 z-10 opacity-70" turn="rotate(180deg)">{bloom(p, 80)}</Pin>
        </>
      ),
      body: "relative z-[1] px-10 pb-14 pt-14 sm:px-12",
      blocks: [
        <Eyebrow key="e" color={c.muted} className="text-[0.68rem] tracking-[0.45em]">— Invitation —</Eyebrow>,
        <Greeting key="g" c={c} lead={cordially} leadClass="mt-8 text-sm" nameColor={c.foreground} nameClass="mt-2 text-xl sm:text-2xl" />,
        <div key="r" className="my-8 border-t" style={{ borderColor: `${border}30` }} />,
        <Names key="n" name="text-[2.6rem] font-bold leading-[1.05] sm:text-5xl" separator="&" separatorClass="block text-xl font-light" separatorColor={c.muted} separatorInHeadingFont />,
        <div key="f" className="mt-4"><FloralDivider palette={p} width={240} height={40} /></div>,
        <Details key="d" variant="labelled" labels={["When", "Where"]} className="mt-6 space-y-3" item="flex max-w-xs gap-3" icon="mt-0.5 h-4 w-4 shrink-0" iconColor={c.muted} label="text-[0.6rem] uppercase tracking-widest" labelColor={c.muted} text="mt-0.5 text-sm" />,
        <div key="b" className="mt-8 border-t pt-8" style={{ borderColor: `${border}30` }}>
          <RsvpButton className="border-b-2 pb-0.5 text-sm font-semibold tracking-widest hover:opacity-60" style={{ borderColor: c.foreground }} />
        </div>,
      ],
    };
  },

  // Garden: botanical wreath, white roses and greenery.
  10: (c) => {
    const border = c.border ?? c.accent;
    const p = PALETTES.botanical;
    return {
      page: { className: "relative flex min-h-dvh items-center justify-center overflow-hidden px-4 pb-12 pt-20 sm:px-8 sm:py-20" },
      backdrop: <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-100/50 via-transparent to-transparent" />,
      card: { className: "relative flex w-full max-w-sm flex-col items-center text-center" },
      body: "relative z-[1] w-full px-6 py-4 sm:px-10",
      blocks: [
        <div key="m" className="flex justify-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-full border-2" style={{ borderColor: `${border}40`, backgroundColor: "rgba(255,255,255,0.8)" }}>
            <span className="text-xl" style={{ color: c.accentText }}>✿</span>
          </div>
        </div>,
        <Eyebrow key="e" color={c.muted} className="mt-4 text-[0.6rem] tracking-[0.4em]">{invitationTitle}</Eyebrow>,
        <Greeting key="g" c={c} lead={cordially} nameColor={c.foreground} nameClass="mt-1 text-3xl font-normal sm:text-4xl" />,
        centred(p, 200, 40, "mt-4"),
        <div key="n">
          <Eyebrow color={c.muted} className="text-xs tracking-[0.2em]"><Say en="Together with family & friends" k="togetherWithFamilies" /></Eyebrow>
          <NamesFrame decoration={<FloralWreath palette={p} size={360} gapDeg={100} />}>
            <Names name="text-[2.3rem] font-normal leading-none sm:text-[2.6rem]" color={c.accentText} separator="&" separatorClass="mt-1 block text-xl [&+*]:mt-1" separatorColor={c.muted} />
          </NamesFrame>
        </div>,
        centred(p, 200, 40, "mt-4"),
        <Details key="d" className="mt-4 space-y-3 rounded-2xl border p-5 backdrop-blur-sm" style={{ borderColor: `${border}30`, backgroundColor: "rgba(255,255,255,0.72)" }} row="" icon="h-4 w-4" iconColor={c.accentText} />,
        { className: "mt-8", content: <RsvpButton className="rounded-full px-10 py-2.5 text-xs font-medium tracking-[0.25em] shadow-md hover:brightness-105" style={{ backgroundColor: c.accentText, color: c.onAccent }} /> },
      ],
    };
  },

  // Sage & Blush: full wreath, sage and dusty rose, romantic script.
  11: (c) => {
    const border = c.border ?? c.accent;
    const p = PALETTES.blushPink;
    return {
      page: { className: "relative flex min-h-dvh items-center justify-center px-4 pb-20 pt-24 sm:px-8 sm:py-20" },
      backdrop: (
        <>
          <Pin at={`left-3 top-3 z-10 w-[64px] sm:w-[100px] ${FLUID}`}>{bloom(p, 100)}</Pin>
          <Pin at={`right-3 top-[4.5rem] z-10 w-[64px] sm:w-[100px] ${FLUID}`} turn="scaleX(-1)">{bloom(p, 100)}</Pin>
          <Pin at={`bottom-3 left-3 z-10 w-[56px] sm:w-[80px] ${FLUID}`} turn="scaleY(-1)">{bloom(p, 80)}</Pin>
          <Pin at={`bottom-3 right-3 z-10 w-[56px] sm:w-[80px] ${FLUID}`} turn="scale(-1,-1)">{bloom(p, 80)}</Pin>
        </>
      ),
      card: { className: "relative flex w-full max-w-sm flex-col items-center text-center" },
      body: "relative z-[1] w-full px-8 py-4 sm:px-12",
      blocks: [
        <Eyebrow key="e" color={c.muted} className="text-[0.6rem] tracking-[0.42em]">{invitationTitle}</Eyebrow>,
        <Ornament key="o" className="mt-2 gap-2" line="w-6" symbol="✿" symbolClass="text-[0.68rem]" color={c.accentText} lineColor={`${border}50`} />,
        <Greeting key="g" c={c} lead={<Say en="you are lovingly invited," k="cordiallyInvited" />} nameColor={c.accentText} nameClass="mt-1 text-3xl sm:text-[2.4rem]" />,
        <div key="n">
          <Eyebrow color={c.muted} className="mt-6 text-xs tracking-[0.22em]">to celebrate the union of</Eyebrow>
          <NamesFrame decoration={<FloralWreath palette={p} size={360} gapDeg={0} />}>
            <Names name="text-[2.3rem] font-normal leading-none sm:text-[2.6rem]" separator="✿ & ✿" separatorClass="mt-1 block text-sm [&+*]:mt-1" separatorColor={c.accentText} />
          </NamesFrame>
        </div>,
        <div key="d" className="mx-auto mt-8 border-b border-t py-6" style={{ borderColor: `${border}40` }}>
          <Details className="space-y-3" iconColor={c.accentText} />
        </div>,
        { className: "mt-8", content: <RsvpButton className="rounded-full border-2 px-10 py-2.5 text-xs tracking-[0.28em] hover:opacity-80" style={{ borderColor: c.accent, color: c.foreground }} /> },
      ],
    };
  },

  // Celestial: midnight navy, starfield, gold accents.
  12: (c, couple, theme) => {
    const gold = c.accent;
    return {
      page: { className: "relative flex min-h-dvh items-center justify-center overflow-hidden px-4 py-12 sm:px-8 sm:py-16" },
      backdrop: <Starfield gold={gold} />,
      card: { className: "relative z-[1] w-full max-w-[26rem] border shadow-2xl", style: { backgroundColor: `${c.surface}e8`, borderColor: `${c.border}60` } },
      frame: (
        <>
          <div className="pointer-events-none absolute inset-0 border" style={{ borderColor: `${gold}25` }} />
          <div className="pointer-events-none absolute inset-[10px] border" style={{ borderColor: `${gold}18` }} />
        </>
      ),
      body: "px-10 pb-12 pt-12 text-center sm:px-12",
      blocks: [
        <div key="m" className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2" style={{ borderColor: `${gold}60`, background: `radial-gradient(circle, ${c.surface} 60%, ${c.background} 100%)` }}>
          <span className="text-2xl tracking-widest" style={{ ...headingStyle(theme), color: gold }}>
            {initial(couple.partnerA)}{initial(couple.partnerB)}
          </span>
        </div>,
        <Eyebrow key="e" color={c.muted} className="mt-5 text-[0.68rem] tracking-[0.55em]">{invitationTitle}</Eyebrow>,
        <Greeting key="g" c={c} lead={<Say en="You are invited," k="cordiallyInvited" />} leadClass="mt-7 text-sm" nameColor={gold} nameClass="mt-1 text-2xl font-normal tracking-wider sm:text-3xl" />,
        <div key="n" className="mx-auto mt-10 border-b border-t py-9" style={{ borderColor: `${gold}28` }}>
          <Eyebrow color={c.muted} className="text-[0.68rem] tracking-[0.38em]">The Marriage of</Eyebrow>
          <Names
            className="mt-5"
            name="text-[2.6rem] font-normal uppercase leading-none tracking-[0.18em] sm:text-[3rem]"
            separatorClass="my-3 flex items-center justify-center gap-3"
            separator={
              <>
                <span className="h-px w-8 opacity-30" style={{ backgroundColor: gold }} />
                <span className="text-sm" style={{ color: gold }}>✦</span>
                <span className="h-px w-8 opacity-30" style={{ backgroundColor: gold }} />
              </>
            }
          />
        </div>,
        <Details key="d" variant="labelled" labels={["Date", "Venue"]} className="mt-8 grid gap-5 sm:grid-cols-2" item="flex items-start gap-2" icon="mt-0.5 h-4 w-4 shrink-0" iconColor={gold} align="text-left" label="text-[0.68rem] uppercase tracking-[0.3em]" labelColor={c.muted} text="mt-0.5 text-xs" />,
        { className: "mt-10", content: <RsvpButton className="border px-12 py-3 text-xs tracking-[0.4em] hover:bg-white/5" style={{ borderColor: `${gold}60`, color: gold }} /> },
      ],
    };
  },

  // Ivory & Petal: cherry blossom branches top and bottom.
  13: (c) => {
    const border = c.border ?? c.accent;
    const rule = <Ornament className="mt-4 gap-3" line="flex-1" symbol="✿" symbolClass="text-base" color={c.accentText} lineColor={`${border}40`} />;
    return {
      page: { className: "relative flex min-h-dvh flex-col items-center justify-center px-4 py-32 sm:px-8" },
      backdrop: (
        <>
          <div className="pointer-events-none absolute left-1/2 top-0 z-10 -translate-x-1/2">
            <CherryBlossomBranch />
          </div>
          <div className="pointer-events-none absolute bottom-0 left-1/2 z-10 -translate-x-1/2" style={{ transform: "translateX(-50%) rotate(180deg)" }}>
            <CherryBlossomBranch />
          </div>
        </>
      ),
      card: { className: "relative z-[1] w-full max-w-[24rem] text-center" },
      frame: <div className="absolute inset-0 border" style={{ borderColor: `${border}55` }} />,
      body: "relative px-10 pb-14 pt-14 sm:px-14 sm:pb-16 sm:pt-16",
      blocks: [
        <Eyebrow key="e" color={c.muted} className="text-[0.68rem] tracking-[0.5em]"><Say en="An Invitation" k="weddingInvitation" /></Eyebrow>,
        rule,
        <Greeting key="g" c={c} lead={<Say en="with love, to" k="cordiallyInvited" />} leadClass="mt-6 text-sm" nameColor={c.accentText} nameClass="mt-1 text-3xl font-normal sm:text-[2.6rem]" />,
        <Eyebrow key="p" color={c.muted} className="mt-8 text-[0.65rem] tracking-[0.28em]">please join us as we celebrate</Eyebrow>,
        <Names key="n" className="mt-5" name="text-[3rem] font-light leading-none sm:text-[3.4rem]" separator="&" separatorClass="mt-2 block text-2xl font-light [&+*]:mt-2" separatorColor={c.accentText} />,
        rule,
        <Details key="d" className="mt-7 space-y-3" iconColor={c.accentText} />,
        { className: "mt-9", content: <RsvpButton className="border px-10 py-2.5 text-xs tracking-[0.35em] hover:opacity-75" style={{ borderColor: border, color: c.foreground }} /> },
      ],
    };
  },

  // Velvet Noir: deep wine, gold filigree, rose clusters.
  14: (c) => {
    const gold = c.accent;
    const p = PALETTES.burgundy;
    return {
      page: { className: "relative flex min-h-dvh items-center justify-center px-4 pb-20 pt-24 sm:px-8 sm:py-16" },
      backdrop: (
        <>
          <Pin at={`-right-4 top-20 z-10 w-[105px] sm:w-[180px] ${FLUID}`}>{cluster(p, 180)}</Pin>
          <Pin at={`-bottom-4 -left-4 z-10 w-[95px] sm:w-[150px] ${FLUID}`} turn="rotate(180deg)">{cluster(p, 150)}</Pin>
        </>
      ),
      card: { className: "relative z-[1] w-full max-w-[26rem] shadow-[0_0_60px_rgba(212,175,55,0.08)]", style: { backgroundColor: c.surface } },
      frame: (
        <>
          <div className="pointer-events-none absolute inset-0 border-2" style={{ borderColor: `${gold}40` }} />
          <div className="pointer-events-none absolute inset-[10px] border" style={{ borderColor: `${gold}22` }} />
          <Pin at="left-3 top-3 z-20"><FiligreeCorner size={52} /></Pin>
          <Pin at="right-3 top-3 z-20" turn="scaleX(-1)"><FiligreeCorner size={52} /></Pin>
          <Pin at="bottom-3 left-3 z-20" turn="scaleY(-1)"><FiligreeCorner size={52} /></Pin>
          <Pin at="bottom-3 right-3 z-20" turn="scale(-1,-1)"><FiligreeCorner size={52} /></Pin>
        </>
      ),
      body: "relative z-[1] px-10 pb-14 pt-12 text-center sm:px-12",
      blocks: [
        <Eyebrow key="e" color={c.muted} className="text-[0.68rem] tracking-[0.5em]">{invitationTitle}</Eyebrow>,
        <Ornament key="o" className="mt-3 gap-2" line="w-8" symbol="✦" symbolClass="text-xs" color={gold} lineColor={`${gold}40`} />,
        <Greeting key="g" c={c} lead={cordially} leadClass="mt-6 text-sm" nameColor={gold} nameClass="mt-1 text-3xl font-normal sm:text-4xl" />,
        centred(p, 200, 36, "mt-7"),
        <div key="n">
          <Eyebrow color={c.muted} className="mt-4 text-[0.62rem] tracking-[0.28em]">To celebrate the marriage of</Eyebrow>
          <Names className="mt-5" name="text-[2.8rem] font-normal leading-none sm:text-[3.2rem]" separator="&" separatorClass="mt-2 block text-xl [&+*]:mt-2" separatorColor={gold} />
        </div>,
        centred(p, 200, 36, "mt-6"),
        <div key="d" className="mx-auto mt-7 border-b border-t py-6" style={{ borderColor: `${gold}22` }}>
          <Details className="space-y-3" iconColor={gold} />
        </div>,
        { className: "mt-9", content: <RsvpButton className="border-2 px-10 py-2.5 text-xs tracking-[0.32em] hover:bg-white/5" style={{ borderColor: `${gold}70`, color: gold }} /> },
      ],
    };
  },

  // Boho Gold: amber, geometric diamond frame, script names.
  15: (c) => {
    const amber = c.accentText;
    const border = c.border ?? c.accent;
    const rule = <Ornament className="mt-3 gap-3" line="w-8 opacity-40" symbol="◆" symbolClass="text-base" color={amber} lineColor={amber} />;
    return {
      page: {
        className: "relative flex min-h-dvh items-center justify-center overflow-hidden px-4 pb-12 pt-20 sm:px-8 sm:py-16",
        style: {
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 60 60'%3E%3Cg fill='none' stroke='%23c47c20' stroke-opacity='0.05' stroke-width='0.8'%3E%3Cpath d='M0 30h60M30 0v60M0 0l60 60M60 0L0 60'/%3E%3C/g%3E%3C/svg%3E\")",
        },
      },
      card: { className: "relative z-[1] w-full max-w-[440px] py-8 text-center" },
      blocks: [
        <Eyebrow key="e" color={c.muted} className="text-[0.6rem] tracking-[0.42em]"><Say en="Together With Their Families" k="togetherWithFamilies" /></Eyebrow>,
        rule,
        <Greeting key="g" c={c} lead={<Say en="invite you," k="cordiallyInvited" />} leadClass="mt-6 text-sm" nameColor={amber} nameClass="mt-1 text-3xl sm:text-[2.5rem]" />,
        <NamesFrame key="n" className="mt-4 aspect-[440/520] w-[min(92vw,440px)]" decoration={<GeometricFloralFrame accent={border} palette={PALETTES.creamGold} width={440} height={520} />}>
          <div className="w-[min(54vw,240px)]">
            <Eyebrow color={c.muted} className="mt-8 text-[0.65rem] tracking-[0.25em]">to witness the marriage of</Eyebrow>
            <Names className="mt-4" name="text-[2.6rem] font-normal leading-none sm:text-[3rem]" separator="&" separatorClass="mt-1 block text-2xl [&+*]:mt-1" separatorColor={amber} />
          </div>
        </NamesFrame>,
        rule,
        <Details key="d" className="mt-7 space-y-3" iconColor={amber} />,
        { className: "mt-10", content: <RsvpButton className="rounded-sm border-2 px-10 py-2.5 text-xs tracking-[0.3em] hover:opacity-80" style={{ borderColor: border, color: c.foreground }} /> },
      ],
    };
  },
};

const STARS: [number, number][] = [
  [8, 12], [18, 5], [30, 20], [45, 8], [55, 18], [70, 4], [82, 14], [92, 7],
  [5, 30], [15, 45], [25, 38], [38, 50], [50, 35], [62, 48], [75, 32], [88, 42],
  [3, 60], [20, 72], [35, 65], [48, 78], [60, 60], [73, 70], [85, 62], [95, 75],
  [10, 85], [28, 90], [42, 82], [58, 92], [72, 85], [90, 88],
  [12, 95], [35, 97], [55, 94], [78, 96],
];

function Starfield({ gold }: { gold: string }) {
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden preserveAspectRatio="xMidYMid slice" viewBox="0 0 100 100">
      {STARS.map(([cx, cy], i) => (
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r={i % 5 === 0 ? 0.55 : i % 3 === 0 ? 0.35 : 0.22}
          fill={i % 4 === 0 ? gold : "#dde4f5"}
          fillOpacity={0.3 + (i % 7) * 0.1}
        />
      ))}
      {[[20, 25], [60, 15], [80, 55], [40, 80]].map(([cx, cy]) => (
        <g key={cx} transform={`translate(${cx},${cy})`} opacity={0.55}>
          <path d="M0,-1.2 L0.22,-0.22 L1.2,0 L0.22,0.22 L0,1.2 L-0.22,0.22 L-1.2,0 L-0.22,-0.22Z" fill={gold} />
        </g>
      ))}
      {[[18, 5, 30, 20, 0.4], [30, 20, 45, 8, 0.4], [45, 8, 55, 18, 0.4], [62, 48, 75, 32, 0.35], [75, 32, 88, 42, 0.35]].map(([x1, y1, x2, y2, o]) => (
        <line key={`${x1}-${y1}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#3a5090" strokeWidth="0.15" strokeOpacity={o} />
      ))}
    </svg>
  );
}
