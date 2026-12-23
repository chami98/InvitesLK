import { AppHeader, AppPage, headerLinkClass, serif } from "@/components/ui";
import { SeatingChart } from "@/components/SeatingChart";
import { cookieName, verifySession } from "@/lib/dashboard-auth";
import { cookies } from "next/headers";
import { fetchCouple } from "@/lib/couples";
import { supabase } from "@/lib/supabase";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ coupleSlug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { coupleSlug } = await params;
  const couple = await fetchCouple(coupleSlug);
  if (!couple) return { title: "Seating Arrangement" };
  return { title: `Seating — ${couple.partnerA} & ${couple.partnerB}` };
}

export default async function SeatingPage({ params }: PageProps) {
  const { coupleSlug } = await params;
  const couple = await fetchCouple(coupleSlug);
  if (!couple) notFound();

  // The PIN is checked on the server, so guest names are never sent to a locked browser.
  const session = (await cookies()).get(cookieName(coupleSlug))?.value;
  if (!verifySession(coupleSlug, couple.rsvpPin, session)) redirect(`/${coupleSlug}/dashboard`);

  const { data: rows } = await supabase
    .from("rsvp_responses")
    .select("*")
    .eq("couple_slug", coupleSlug)
    .order("submitted_at", { ascending: false });

  const rsvpResponses = rows ?? [];

  return (
    <AppPage>
      <AppHeader
        wide="max-w-5xl"
        left={
          <Link href={`/${coupleSlug}/dashboard`} className={headerLinkClass}>
            ← Back to dashboard
          </Link>
        }
      />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <h1 className="text-3xl text-ink sm:text-4xl" style={serif}>
          Seating arrangement
        </h1>
        <p className="mb-6 mt-1 text-sm text-muted">
          {couple.partnerA} &amp; {couple.partnerB}
        </p>
        <SeatingChart coupleSlug={coupleSlug} rsvpResponses={rsvpResponses} />
      </main>
    </AppPage>
  );
}
