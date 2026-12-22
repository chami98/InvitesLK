import { DashboardApp } from "@/components/dashboard/DashboardApp";
import { cookieName, verifySession } from "@/lib/dashboard-auth";
import { fetchCouple } from "@/lib/couples";
import { getEventStatus } from "@/lib/event";
import { toLocale } from "@/lib/i18n";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";

const currentTime = () => Date.now();

type PageProps = { params: Promise<{ coupleSlug: string }> };

export const metadata: Metadata = {
  title: "Couple dashboard",
  robots: { index: false, follow: false },
};

export default async function DashboardPage({ params }: PageProps) {
  const { coupleSlug } = await params;
  const couple = await fetchCouple(coupleSlug);
  if (!couple) notFound();

  const session = (await cookies()).get(cookieName(coupleSlug))?.value;
  const unlocked = verifySession(coupleSlug, couple.rsvpPin, session);
  const now = currentTime();
  const status = getEventStatus(couple, now);

  // Only public details go to the browser here. Replies are fetched after the PIN is accepted.
  return (
    <DashboardApp
      initialUnlocked={unlocked}
      couple={{
        slug: coupleSlug,
        names: `${couple.partnerA} & ${couple.partnerB}`,
        date: couple.date,
        venue: couple.venue,
        locale: toLocale(couple.locale),
        phase: status.phase,
        startsAt: status.startsAt,
        now,
      }}
    />
  );
}
