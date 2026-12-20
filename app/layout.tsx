import type { Metadata, Viewport } from "next";
import {
  Caveat,
  Cinzel,
  Cormorant,
  DM_Sans,
  Fraunces,
  Great_Vibes,
  Inter,
  Italiana,
  Jost,
  Libre_Baskerville,
  Lora,
  Noto_Sans_Sinhala,
  Noto_Sans_Tamil,
  Nunito,
  Outfit,
  Parisienne,
  Playfair_Display,
  Syne,
} from "next/font/google";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

// No preloading: it is per build, not per template, so every page would fetch every family.
// The browser downloads only the faces a page actually renders.
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair", preload: false,
});
const lora = Lora({ subsets: ["latin"], variable: "--font-lora", preload: false });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", preload: false });
const greatVibes = Great_Vibes({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-great-vibes", preload: false,
});
const cormorant = Cormorant({ subsets: ["latin"], variable: "--font-cormorant", preload: false });
const cinzel = Cinzel({ subsets: ["latin"], variable: "--font-cinzel", preload: false });
const jost = Jost({ subsets: ["latin"], variable: "--font-jost", preload: false });
const libreBaskerville = Libre_Baskerville({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-libre-baskerville", preload: false,
});
const caveat = Caveat({ subsets: ["latin"], variable: "--font-caveat", preload: false });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit", preload: false });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", preload: false });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", preload: false });
const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito", preload: false });
const italiana = Italiana({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-italiana", preload: false,
});
const syne = Syne({ subsets: ["latin"], variable: "--font-syne", preload: false });
const parisienne = Parisienne({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-parisienne", preload: false,
});

// Not preloaded: browsers only fetch these when a page actually contains Sinhala or Tamil.
const notoSinhala = Noto_Sans_Sinhala({ subsets: ["sinhala"], variable: "--font-noto-sinhala", preload: false });
const notoTamil = Noto_Sans_Tamil({ subsets: ["tamil"], variable: "--font-noto-tamil", preload: false });

const fontVariables = [
  notoSinhala.variable,
  notoTamil.variable,
  playfair.variable,
  lora.variable,
  inter.variable,
  greatVibes.variable,
  cormorant.variable,
  cinzel.variable,
  jost.variable,
  libreBaskerville.variable,
  caveat.variable,
  outfit.variable,
  dmSans.variable,
  fraunces.variable,
  nunito.variable,
  italiana.variable,
  syne.variable,
  parisienne.variable,
].join(" ");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "InvitesLK",
  description: "Personalized wedding invitation experiences.",
};

/** Lets env(safe-area-inset-*) report notches and home indicators. */
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fontVariables} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full scroll-smooth">{children}</body>
    </html>
  );
}
