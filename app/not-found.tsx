import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui";

export const metadata: Metadata = {
  title: "Invitation not found | InvitesLK",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="app-theme flex min-h-dvh flex-col items-center justify-center gap-5 bg-app px-6 text-center text-ink">
      <p className="text-xs font-semibold uppercase tracking-[0.38em] text-muted">Page not found</p>
      <h1
        className="text-balance text-4xl sm:text-5xl"
        style={{ fontFamily: "var(--font-playfair), serif" }}
      >
        This invitation has wandered off
      </h1>
      <p className="max-w-md text-balance text-sm leading-relaxed text-muted">
        The link may be mistyped or no longer active. Please check with the couple for your personal
        invitation link, or browse our designs.
      </p>
      <ButtonLink href="/" variant="primary" className="mt-2">
        Back to the InvitesLK gallery
      </ButtonLink>
    </main>
  );
}
