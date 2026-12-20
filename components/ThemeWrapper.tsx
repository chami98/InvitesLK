"use client";

import type { WeddingTheme } from "@/lib/data";
import type { CSSProperties, ReactNode } from "react";

type ThemeWrapperProps = {
  theme: WeddingTheme;
  children: ReactNode;
  className?: string;
  lang?: string;
};

/**
 * Applies global visual tokens (background, text, font body) for the active template.
 */
export function ThemeWrapper({ theme, children, className = "", lang }: ThemeWrapperProps) {
  const { colors, fonts } = theme;
  return (
    <div
      lang={lang}
      className={`relative min-h-dvh w-full overflow-x-clip ${className}`}
      style={{
        backgroundColor: colors.background,
        color: colors.foreground,
        fontFamily: fontStack(fonts.bodyVar, "sans-serif"),
        // expose for children / arbitrary CSS
        ["--theme-accent" as string]: colors.accent,
        ["--focus-ring" as string]: colors.foreground,
        ["--theme-muted" as string]: colors.muted,
        ["--theme-border" as string]: colors.border ?? colors.accent,
        ["--theme-surface" as string]: colors.surface ?? colors.background,
        ["--theme-foreground" as string]: colors.foreground,
      }}
    >
      {children}
    </div>
  );
}

export function headingStyle(theme: WeddingTheme): CSSProperties {
  return { fontFamily: fontStack(theme.fonts.headingVar, "serif") };
}

/** The template's face first, then faces that cover Sinhala and Tamil. */
export function fontStack(variable: string, generic: "serif" | "sans-serif") {
  return `var(${variable}), var(--font-noto-sinhala), var(--font-noto-tamil), ${generic}`;
}
