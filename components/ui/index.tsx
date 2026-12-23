/** Shared building blocks for the app pages: home, dashboard, seating and admin. Not used by invitation templates. */
import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

export const serif = { fontFamily: "var(--font-playfair), serif" };

export type ButtonVariant = "primary" | "secondary" | "danger" | "onDark" | "onDarkOutline";

const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 text-center text-sm font-semibold leading-snug disabled:cursor-not-allowed disabled:opacity-50 print:hidden";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-primary text-white hover:bg-primary-hover",
  secondary: "border border-line-strong bg-surface text-ink-soft hover:bg-hover",
  danger: "bg-danger-solid text-white hover:bg-danger",
  // On the emerald-950 panel: white button with emerald text, and a white outline button.
  onDark: "bg-white text-panel hover:bg-panel-ink [--focus-ring:#fff]",
  onDarkOutline: "border border-white text-white hover:bg-white/10 [--focus-ring:#fff]",
};

export const buttonClass = (variant: ButtonVariant = "secondary", className = "") =>
  `${base} ${variants[variant]} ${className}`.trim();

export function Button({ variant = "secondary", className, type = "button", ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return <button type={type} className={buttonClass(variant, className)} {...rest} />;
}

/** A link that looks like a button. Internal paths use next/link, anything else is a plain anchor. */
export function ButtonLink({ variant = "secondary", className, href, children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: ButtonVariant; href: string }) {
  const cls = buttonClass(variant, className);
  return href.startsWith("/") && !href.startsWith("//") ? (
    <Link href={href} prefetch={false} className={cls} {...rest}>
      {children}
    </Link>
  ) : (
    <a href={href} className={cls} {...rest}>
      {children}
    </a>
  );
}

export const cardClass = "rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-5";
export const headingClass = "text-lg font-semibold text-ink";
export const inputClass =
  "min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 text-ink placeholder:text-muted";
export const labelClass = "text-sm font-medium text-ink";
export const errorClass = "rounded-lg border border-danger-line bg-danger-soft px-4 py-3 text-sm text-danger";

export function Card({ className = "", children, ...rest }: React.HTMLAttributes<HTMLElement> & { children: ReactNode }) {
  return (
    <section className={`${cardClass} ${className}`.trim()} {...rest}>
      {children}
    </section>
  );
}

/** The page background wrapper: light, with the emerald focus ring. */
export function AppPage({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`app-theme min-h-dvh bg-app text-ink ${className}`.trim()}>{children}</div>;
}

/** Compact top bar with the InvitesLK logo. `left` follows the logo, `right` sits at the far end. */
export function AppHeader({ left, right, wide = "max-w-6xl" }: { left?: ReactNode; right?: ReactNode; wide?: string }) {
  return (
    <header data-section="header" className="border-b border-line bg-surface print:hidden">
      <div className={`mx-auto flex ${wide} flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2 sm:px-6`}>
        <div className="flex flex-wrap items-center gap-x-4">
          <Link href="/" prefetch={false} className="flex min-h-11 items-center gap-2 font-semibold text-ink">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-mark.png" alt="" width={32} height={32} />
            InvitesLK
          </Link>
          {left}
        </div>
        {right ? <div className="flex flex-wrap items-center gap-2">{right}</div> : null}
      </div>
    </header>
  );
}

export const headerLinkClass =
  "inline-flex min-h-11 items-center text-sm font-medium text-link underline underline-offset-4";
