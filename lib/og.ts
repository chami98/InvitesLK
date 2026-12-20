import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Template heading font (CSS variable) → file in assets/og-fonts and its family name. */
const FONTS: Record<string, [file: string, family: string]> = {
  "--font-playfair": ["playfair.ttf", "Playfair Display"],
  "--font-inter": ["inter.ttf", "Inter"],
  "--font-great-vibes": ["great-vibes.ttf", "Great Vibes"],
  "--font-cinzel": ["cinzel.ttf", "Cinzel"],
  "--font-libre-baskerville": ["libre-baskerville.ttf", "Libre Baskerville"],
  "--font-outfit": ["outfit.ttf", "Outfit"],
  "--font-fraunces": ["fraunces.ttf", "Fraunces"],
  "--font-cormorant": ["cormorant.ttf", "Cormorant"],
  "--font-syne": ["syne.ttf", "Syne"],
  "--font-parisienne": ["parisienne.ttf", "Parisienne"],
};

export async function loadOgFont(headingVar: string) {
  const [file, name] = FONTS[headingVar] ?? FONTS["--font-playfair"];
  const data = await readFile(join(process.cwd(), "assets/og-fonts", file));
  return { name, data, weight: 400 as const, style: "normal" as const };
}
