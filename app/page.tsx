import { GuestLinks } from "@/components/landing/GuestLinks";
import { TemplateGallery, type Design, type Style } from "@/components/landing/TemplateGallery";
import { BUSINESS, enquiryLink, PRICING, TESTIMONIALS } from "@/lib/business";
import { MOCK_COUPLES, WEDDING_TEMPLATES } from "@/lib/data";
import { SITE_URL } from "@/lib/site";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "InvitesLK — Digital Wedding Invitations in Sri Lanka",
  description:
    "Personalised digital wedding invitations for Sri Lankan couples, with RSVP, maps and WhatsApp sharing.",
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "InvitesLK", url: "/" },
  twitter: { card: "summary_large_image" },
};

/** Style filters, flower palette and sample guest for each template. */
const CARDS: Record<number, [Style[], Design["palette"], string]> = {
  1: [["Classic", "Floral"], "burgundy", "Mr. & Mrs. Perera"],
  2: [["Minimal", "Floral"], "blushPink", "Nuwan Silva"],
  3: [["Floral"], "deepPink", "Mr. & Mrs. Rodrigo"],
  4: [["Dark", "Classic"], "creamGold", "Chaminda Jayawardena"],
  5: [["Classic", "Floral"], "terracotta", "The Wickramasinghe Family"],
  6: [["Floral"], "coral", "Dr. Rajan & Family"],
  7: [["Floral"], "terracotta", "Amali Fernando"],
  8: [["Dark", "Floral"], "lavender", "Mr. & Mrs. Dissanayake"],
  9: [["Minimal"], "blushPink", "Saman Bandara"],
  10: [["Floral"], "botanical", "The Rajapaksa Family"],
  11: [["Floral"], "botanical", "Nimesha & Rohan"],
  12: [["Dark"], "lavender", "The Fernando Family"],
  13: [["Minimal", "Floral"], "blushPink", "Dr. Priyantha & Family"],
  14: [["Dark", "Floral"], "burgundy", "Mr. & Mrs. Wijeratne"],
  15: [["Classic"], "creamGold", "Kavinga Senanayake"],
};

/** One card per template; a second demo couple on the same design isn't a second design. */
const DESIGNS: Design[] = Object.values(WEDDING_TEMPLATES).flatMap((theme) => {
  const couple = MOCK_COUPLES.find((c) => c.templateId === theme.templateId);
  if (!couple) return [];
  const [styles, palette, guest] = CARDS[theme.templateId];
  const href = `/${couple.slug}?invite=${encodeURIComponent(guest)}`;
  const { partnerA, partnerB, date } = couple;
  return [{ theme, partnerA, partnerB, date, href, styles, palette }];
});

const STEPS = [
  ["Choose a design", "Preview any demo on your phone, then tell us which one feels like you."],
  ["Send us your details", "Names, date, venue, agenda and photos. We set up your invitation."],
  ["Share on WhatsApp", "Every guest gets a link with their own name, and replies online."],
];

const FAQ = [
  ["Do guests need to install an app?", "No. The invitation opens in the browser on any phone or computer."],
  ["Can each guest see their own name?", "Yes. Each personal link greets that guest by name."],
  ["How do RSVPs work?", "Guests reply on the invitation. You see replies in a PIN-protected dashboard. Replies close 7 days before the wedding unless you choose another date."],
  ["Can we limit how many people each invitation brings?", "Yes. You set the largest party size the RSVP form accepts."],
  ["Can it be in Sinhala or Tamil?", "Names can be in Sinhala or Tamil. The envelope, countdown and main card headings are available in both; the rest of the page is in English for now."],
  ["Will the invitation show up on Google?", "Invitation pages ask search engines not to list them. Anyone who has the link can still open it."],
];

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
    {
      "@type": "FAQPage",
      mainEntity: FAQ.map(([question, answer]) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    },
  ],
};

const serif = { fontFamily: "var(--font-playfair), serif" };
const primary =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-white px-7 text-sm font-semibold text-slate-900 hover:bg-slate-200";
const secondary =
  "inline-flex min-h-12 items-center justify-center rounded-full border border-slate-400 px-7 text-sm font-semibold text-white hover:border-white";
const create = enquiryLink("Hello InvitesLK, we'd like to create our wedding invitation.");

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-6 border-t border-slate-800 px-4 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-7xl">
        <h2 id={`${id}-title`} className="mb-10 text-balance text-center text-3xl text-white sm:text-4xl" style={serif}>
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}

/** Marks content the business still has to supply. */
function Placeholder({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded border border-dashed border-amber-300 px-2 py-0.5 text-sm text-amber-200">
      Placeholder: {children}
    </span>
  );
}

export default function Home() {
  const contacts = [
    ["WhatsApp", BUSINESS.whatsapp && create, "business number"],
    ["Email", BUSINESS.email && `mailto:${BUSINESS.email}`, "email address"],
    ["Facebook", BUSINESS.facebook, "Facebook page"],
    ["Instagram", BUSINESS.instagram, "Instagram page"],
  ];

  return (
    <div className="min-h-dvh bg-slate-900 text-slate-300">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA).replace(/</g, "\\u003c") }}
      />

      <header className="px-4 pb-16 pt-14 text-center sm:px-8 sm:pt-20">
        <p className="text-xs font-semibold uppercase tracking-[0.38em] text-slate-300">
          Digital Wedding Invitations
        </p>
        <h1 className="mt-4 text-5xl text-white sm:text-6xl" style={serif}>
          InvitesLK
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-balance text-base leading-relaxed">
          {DESIGNS.length} beautiful designs. Each guest opens a personal invitation with your
          agenda, venue map and online RSVP, on any device.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a href={create} className={primary}>
            Create your invitation
          </a>
          <a href="#designs" className={secondary}>
            Browse designs
          </a>
        </div>
      </header>

      <main>
        <Section id="how" title="How it works">
          <ol className="grid gap-5 sm:grid-cols-3">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="rounded-2xl border border-slate-700 p-6">
                <span className="text-sm font-semibold text-amber-200">Step {i + 1}</span>
                <h3 className="mt-2 text-lg font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed">{text}</p>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="designs" title="Choose your design">
          <TemplateGallery designs={DESIGNS} />
        </Section>

        <Section id="guest-links" title="Personal links for your guests">
          <p className="mx-auto mb-8 max-w-xl text-balance text-center text-sm">
            Try it with a sample wedding: type your guests&apos; names, then copy or WhatsApp each link.
          </p>
          <GuestLinks weddings={MOCK_COUPLES.map((c) => ({ slug: c.slug, label: `${c.partnerA} & ${c.partnerB}` }))} />
        </Section>

        <Section id="pricing" title="Pricing">
          <ul className="grid gap-5 sm:grid-cols-3">
            {PRICING.map((tier) => (
              <li key={tier.name} className="flex flex-col rounded-2xl border border-slate-700 p-6">
                <h3 className="text-lg font-semibold text-white">{tier.name}</h3>
                <p className="mt-3 text-3xl text-white" style={serif}>
                  {tier.priceLkr === null ? (
                    <Placeholder>price in LKR</Placeholder>
                  ) : (
                    `LKR ${tier.priceLkr.toLocaleString("en-LK")}`
                  )}
                </p>
                <ul className="mt-4 flex-1 space-y-2 text-sm">
                  {tier.features.map((feature) => (
                    <li key={feature}>✓ {feature}</li>
                  ))}
                </ul>
                <a href={enquiryLink(`Hello InvitesLK, I'm interested in the ${tier.name} package.`)} className={`${secondary} mt-6`}>
                  Ask about {tier.name}
                </a>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="testimonials" title="From our couples">
          <ul className="grid gap-5 sm:grid-cols-3">
            {TESTIMONIALS.length
              ? TESTIMONIALS.map((t) => (
                  <li key={t.name} className="rounded-2xl border border-slate-700 p-6">
                    <blockquote className="text-sm leading-relaxed">“{t.quote}”</blockquote>
                    <p className="mt-3 text-sm font-semibold text-white">{t.name}</p>
                  </li>
                ))
              : [1, 2, 3].map((n) => (
                  <li key={n} className="rounded-2xl border border-slate-700 p-6 text-center">
                    <Placeholder>real couple review {n}</Placeholder>
                  </li>
                ))}
          </ul>
        </Section>

        <Section id="faq" title="Questions">
          <div className="mx-auto max-w-2xl divide-y divide-slate-700">
            {FAQ.map(([question, answer]) => (
              <details key={question}>
                <summary className="flex min-h-14 cursor-pointer items-center py-3 font-medium text-white">
                  {question}
                </summary>
                <p className="pb-5 text-sm leading-relaxed">{answer}</p>
              </details>
            ))}
          </div>
        </Section>

        <Section id="contact" title="Contact us">
          <ul className="mx-auto flex max-w-2xl flex-col items-center gap-4">
            {contacts.map(([label, href, missing]) => (
              <li key={label}>
                {href ? (
                  <a href={href} className={secondary}>
                    {label}
                  </a>
                ) : (
                  <Placeholder>
                    {label}: add the {missing}
                  </Placeholder>
                )}
              </li>
            ))}
          </ul>
        </Section>
      </main>

      <footer className="border-t border-slate-800 px-4 py-10 text-center text-sm">
        <nav aria-label="Footer" className="mb-4 flex flex-wrap justify-center gap-x-6">
          {[
            ["#designs", "Designs"],
            ["#pricing", "Pricing"],
            ["#faq", "FAQ"],
            ["#contact", "Contact & social"],
          ].map(([href, label]) => (
            <a key={href} href={href} className="inline-flex min-h-11 items-center underline underline-offset-4">
              {label}
            </a>
          ))}
          {BUSINESS.whatsapp ? (
            <a href={create} className="inline-flex min-h-11 items-center underline underline-offset-4">
              WhatsApp
            </a>
          ) : null}
          <Link href="/admin" prefetch={false} className="inline-flex min-h-11 items-center underline underline-offset-4">
            Couple admin
          </Link>
        </nav>
        <p>
          © {new Date().getFullYear()} InvitesLK. Crafted with care for your special day.
        </p>
      </footer>
    </div>
  );
}
