import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Invitation not found | InvitesLK",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-5 bg-slate-900 px-6 text-center text-slate-100">
      <p className="text-xs font-semibold uppercase tracking-[0.38em] text-slate-300">Page not found</p>
      <h1
        className="text-balance text-4xl sm:text-5xl"
        style={{ fontFamily: "var(--font-playfair), serif" }}
      >
        This invitation has wandered off
      </h1>
      <p className="max-w-md text-balance text-sm leading-relaxed text-slate-300">
        The link may be mistyped or no longer active. Please check with the couple for your personal
        invitation link, or browse our designs.
      </p>
      <Link
        href="/"
        className="mt-2 inline-flex min-h-11 items-center rounded-full bg-white px-7 text-sm font-semibold text-slate-900"
      >
        Back to the InvitesLK gallery
      </Link>
    </main>
  );
}
