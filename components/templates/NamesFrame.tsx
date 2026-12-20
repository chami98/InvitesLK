import type { ReactNode } from "react";

type NamesFrameProps = {
  /** An SVG that surrounds the names; it is stretched to the frame. */
  decoration: ReactNode;
  children: ReactNode;
  /** Aspect ratio and width of the frame. */
  className?: string;
};

/**
 * Reserves the empty middle of a wreath or geometric frame for the couple's names,
 * so decorations are sized around the text instead of floating across the page.
 */
export function NamesFrame({
  decoration,
  children,
  className = "aspect-square w-[min(92vw,390px)]",
}: NamesFrameProps) {
  return (
    <div className={`relative mx-auto flex shrink-0 items-center justify-center ${className}`}>
      <div className="pointer-events-none absolute inset-0 [&>svg]:h-full [&>svg]:w-full">{decoration}</div>
      <div className="relative">{children}</div>
    </div>
  );
}
