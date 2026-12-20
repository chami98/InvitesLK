import { InvitationClient } from "@/components/InvitationClient";
import { fetchCouple } from "@/lib/couples";
import { getThemeForTemplateId } from "@/lib/data";
import { toLocale } from "@/lib/i18n";
import { sanitizeInviteName } from "@/lib/invite";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type PageProps = {
  params: Promise<{ coupleSlug: string }>;
  searchParams: Promise<{ invite?: string | string[]; lang?: string | string[] }>;
};

/** Read once per request; the client keeps it fresh after hydration. */
const currentTime = () => Date.now();

// Built from the couple alone, so a guest's ?invite= name never reaches tags or previews.
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { coupleSlug } = await params;
  const couple = await fetchCouple(coupleSlug);
  const robots = { index: false, follow: false };

  if (!couple) return { title: "Invitation — InvitesLK", robots };

  const title = `${couple.partnerA} & ${couple.partnerB} — Wedding Invitation`;
  const description = `You're invited to the wedding of ${couple.partnerA} and ${couple.partnerB} on ${couple.date} at ${couple.venue}.`;
  return {
    title,
    description,
    robots,
    openGraph: { title, description, type: "website", siteName: "InvitesLK", url: `/${couple.slug}` },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function CoupleInvitePage({ params, searchParams }: PageProps) {
  const { coupleSlug } = await params;
  const sp = await searchParams;

  const couple = await fetchCouple(coupleSlug);
  if (!couple) notFound();

  const theme = getThemeForTemplateId(couple.templateId);
  if (!theme) notFound();

  const inviteeName = sanitizeInviteName(sp.invite);

  return (
    <InvitationClient
      couple={couple}
      theme={theme}
      inviteeName={inviteeName}
      initialNow={currentTime()}
      // ?lang=si or ?lang=ta previews a translation.
      locale={toLocale(sp.lang ?? couple.locale)}
    />
  );
}
