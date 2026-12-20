import { LandingContent } from "@/components/LandingContent";
import { SITE_URL } from "@/lib/site";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "InvitesLK — Digital Wedding Invitations in Sri Lanka",
  description:
    "Personalised digital wedding invitations for Sri Lankan couples, with RSVP, maps and WhatsApp sharing.",
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "InvitesLK", url: "/" },
  twitter: { card: "summary_large_image" },
};

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": `${SITE_URL}/#org`, name: "InvitesLK", url: SITE_URL, logo: `${SITE_URL}/apple-icon` },
    {
      "@type": "Service",
      name: "Digital wedding invitations",
      provider: { "@id": `${SITE_URL}/#org` },
      areaServed: { "@type": "Country", name: "Sri Lanka" },
    },
  ],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA).replace(/</g, "\\u003c") }}
      />
      <LandingContent />
    </>
  );
}
