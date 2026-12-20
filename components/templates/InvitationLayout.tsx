"use client";

import { AnimatedBlock } from "@/components/AnimatedBlock";
import { headingStyle } from "@/components/ThemeWrapper";
import { VenueLink } from "@/components/VenueLink";
import { WeddingDate } from "@/components/WeddingDate";
import type { CoupleInvite, WeddingTheme } from "@/lib/data";
import { getDictionary, type Dictionary, type Locale } from "@/lib/i18n";
import { Calendar, MapPin } from "lucide-react";
import { createContext, useContext, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { DESIGNS } from "./designs";

export type InvitationProps = {
  theme: WeddingTheme;
  inviteeName: string;
  couple: CoupleInvite;
  locale: Locale;
  /** Pass the click event through so focus can return to the button afterwards. */
  onOpenRSVP: (e: MouseEvent<HTMLElement>) => void;
};

/** Everything a template may change. Structure, order of rendering and behaviour are shared. */
export type Design = {
  page: { className: string; style?: CSSProperties };
  /** Decorations behind or around the card, positioned against the page. */
  backdrop?: ReactNode;
  card: { className: string; style?: CSSProperties };
  /** Borders and corner decorations, positioned against the card. */
  frame?: ReactNode;
  /** Padding wrapper for the content; omit when the card itself is the wrapper. */
  body?: string;
  blocks: (ReactNode | { className: string; content: ReactNode })[];
};

const Invitation = createContext<InvitationProps | null>(null);

function useInvitation() {
  const value = useContext(Invitation);
  if (!value) throw new Error("Invitation parts must be rendered inside InvitationLayout");
  return value;
}

export function InvitationLayout({ templateId, ...props }: InvitationProps & { templateId: number }) {
  const design = (DESIGNS[templateId] ?? DESIGNS[1])(props.theme.colors, props.couple, props.theme);
  const blocks = design.blocks.map((block, i) => {
    const wrapped = block !== null && typeof block === "object" && "content" in block;
    return (
      <AnimatedBlock key={i} delay={i * 0.07} className={wrapped ? block.className : undefined}>
        {wrapped ? block.content : block}
      </AnimatedBlock>
    );
  });

  return (
    <Invitation.Provider value={props}>
      <div
        className={design.page.className}
        style={{ backgroundColor: props.theme.colors.background, ...design.page.style }}
      >
        {design.backdrop}
        <div className={design.card.className} style={design.card.style}>
          {design.frame}
          {design.body ? <div className={design.body}>{blocks}</div> : blocks}
        </div>
      </div>
    </Invitation.Provider>
  );
}

/** Standard wording: English may be phrased per design, translations use the shared dictionary. */
export function Say({ en, k }: { en: string; k: keyof Dictionary }) {
  const { locale } = useInvitation();
  return locale === "en" ? en : getDictionary(locale)[k];
}

/** The guest's own name, as a line or inside a sentence. */
export function GuestName({ as: Tag = "p", className, color, heading = true }: {
  as?: "p" | "span";
  className?: string;
  color: string;
  heading?: boolean;
}) {
  const { inviteeName, theme } = useInvitation();
  return (
    <Tag className={className} style={{ ...(heading ? headingStyle(theme) : {}), color }}>
      {inviteeName}
    </Tag>
  );
}

/** The couple's names: the page's main heading in every design. */
export function Names({ className, name, separator, separatorClass, separatorColor, separatorInHeadingFont, color }: {
  className?: string;
  name: string;
  separator: ReactNode;
  separatorClass?: string;
  separatorColor?: string;
  separatorInHeadingFont?: boolean;
  color?: string;
}) {
  const { couple, theme } = useInvitation();
  const style = { ...headingStyle(theme), ...(color ? { color } : {}) };
  return (
    <h1 className={className}>
      <span className={`block ${name}`} style={style}>{couple.partnerA}</span>{" "}
      <span className={separatorClass ?? "block"} style={{ ...(separatorInHeadingFont ? headingStyle(theme) : {}), color: separatorColor }}>{separator}</span>{" "}
      <span className={`block ${name}`} style={style}>{couple.partnerB}</span>
    </h1>
  );
}

type DetailsProps = {
  className: string;
  style?: CSSProperties;
  iconColor?: string;
} & (
  | { variant?: "rows"; row?: string; icon?: string }
  /** Icon beside a small label and value. */
  | { variant: "labelled"; labels: [string, string]; item: string; itemStyle?: CSSProperties; icon: string; label: string; labelColor: string; text: string; align?: string }
  /** Icon and label centred above the value. */
  | { variant: "stacked" }
  /** Icon in a tinted tile. */
  | { variant: "tiles"; tile: string }
);

/** Date and venue. */
export function Details(props: DetailsProps) {
  const { couple } = useInvitation();
  const items = [
    { Icon: Calendar, value: <WeddingDate date={couple.date} /> },
    { Icon: MapPin, value: <VenueLink couple={couple} /> },
  ];
  const { className, style, iconColor } = props;

  return (
    <div className={className} style={style}>
      {items.map(({ Icon, value }, i) => {
        if (props.variant === "labelled") {
          return (
            <div key={i} className={props.item} style={props.itemStyle}>
              <Icon className={props.icon} style={{ color: iconColor }} />
              <div className={props.align}>
                <p className={props.label} style={{ color: props.labelColor }}>{props.labels[i]}</p>
                <p className={props.text}>{value}</p>
              </div>
            </div>
          );
        }
        if (props.variant === "stacked") {
          return (
            <div key={i} className="text-center">
              <div className="flex items-center justify-center gap-1.5" style={{ color: iconColor }}>
                <Icon className="h-4 w-4" />
                <span className="text-[0.6rem] uppercase tracking-widest">{i ? "Venue" : "Date"}</span>
              </div>
              <p className="mt-1.5 text-sm">{value}</p>
            </div>
          );
        }
        if (props.variant === "tiles") {
          return (
            <div key={i} className="flex items-center justify-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ backgroundColor: props.tile }}>
                <Icon className="h-4 w-4" style={{ color: iconColor }} />
              </div>
              <p className="text-sm">{value}</p>
            </div>
          );
        }
        const size = props.icon ?? "h-3.5 w-3.5";
        const row = props.row ?? "justify-center";
        // The venue can wrap, so its icon aligns with the first line.
        return (
          <div key={i} className={`flex gap-2 ${row} ${i ? "items-start" : "items-center"}`}>
            <Icon className={`${i ? "mt-0.5 " : ""}${size} shrink-0`} style={{ color: iconColor }} />
            <p className="text-sm">{value}</p>
          </div>
        );
      })}
    </div>
  );
}

export function RsvpButton({ className, style }: { className: string; style: CSSProperties }) {
  const { onOpenRSVP } = useInvitation();
  return (
    <button type="button" onClick={onOpenRSVP} className={`min-h-11 min-w-11 uppercase transition ${className}`} style={style}>
      <Say en="RSVP" k="rsvp" />
    </button>
  );
}

/** A short line either side of a symbol. */
export function Ornament({ className, line, symbol, symbolClass, color, lineColor }: {
  className: string;
  line: string;
  symbol: string;
  symbolClass: string;
  color: string;
  lineColor: string;
}) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <span className={`h-px ${line}`} style={{ backgroundColor: lineColor }} />
      <span className={symbolClass} style={{ color }}>{symbol}</span>
      <span className={`h-px ${line}`} style={{ backgroundColor: lineColor }} />
    </div>
  );
}
