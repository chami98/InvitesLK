/**
 * Mock wedding invitation data: 10 visual templates + couple records keyed by slug.
 */

export type WeddingTheme = {
  templateId: number;
  name: string;
  colors: {
    background: string;
    foreground: string;
    accent: string;
    /** Accent darkened (or lightened) enough for small text: at least 4.5:1. */
    accentText: string;
    /** Text colour on a solid accentText fill. */
    onAccent: string;
    muted: string;
    surface?: string;
    border?: string;
  };
  fonts: {
    /** CSS variable name on <html>, e.g. `--font-playfair` */
    headingVar: string;
    bodyVar: string;
  };
};

export type GalleryImage = {
  src: string;
  alt: string;
  caption?: string;
  credit?: { author: string; licence: string; url: string };
};

export type AgendaItem = {
  /** Display time, e.g. "2:30 PM" */
  time: string;
  title: string;
  description?: string;
  /** Optional room / area (defaults to main venue when omitted in UI). */
  location?: string;
};

export type PartnerRole = "bride" | "groom";

export type CoupleInvite = {
  slug: string;
  partnerA: string;
  partnerB: string;
  date: string;
  venue: string;
  /** Optional Google Maps link for an exact pin (falls back to a search for `venue`). */
  venueMapUrl?: string;
  templateId: number;
  /** Who is who. Drives wording such as "their daughter" / "their son". */
  partnerARole?: PartnerRole;
  partnerBRole?: PartnerRole;
  /** Hosts' line, normally partnerA's parents, e.g. "Mr. & Mrs. Sunil Perera". */
  hosts?: string;
  /** Last day guests can reply (YYYY-MM-DD, Sri Lanka time). Defaults to 7 days before the wedding. */
  rsvpDeadline?: string;
  /** Largest party size (including the guest) this invitation accepts. Defaults to 10. */
  maxGuests?: number;
  /** Curated placeholder photos (replace with your own). */
  gallery: GalleryImage[];
  /** Wedding day timeline. */
  agenda: AgendaItem[];
  /** PIN required to view the RSVP dashboard. */
  rsvpPin: string;
};

/**
 * Demo photography from Wikimedia Commons (resized and cropped). Captions describe only what is
 * pictured, never the fictional couple, and each licence requires the credit shown in the gallery.
 */
const WEDDING_PHOTOS: GalleryImage[] = [
  {
    src: "/gallery/poruwa-ceremony.jpg",
    alt: "A couple standing on a flower-topped Poruwa during a wedding ceremony",
    caption: "The Poruwa ceremony",
    credit: { author: "Chethikapri", licence: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:A_traditional_Sri_Lankan_wedding_ceremony.jpg" },
  },
  {
    src: "/gallery/kandyan-attire.jpg",
    alt: "Kandyan bridal and groom attire with a cascading white bouquet",
    caption: "Kandyan wedding dress",
    credit: { author: "ChanakaW", licence: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Sri_lankan_Bride_and_Groom.png" },
  },
  {
    src: "/gallery/traditional-welcome.jpg",
    alt: "Kandyan dancers and drummers performing a traditional welcome",
    caption: "A traditional welcome",
    credit: { author: "Wildphotosapiens", licence: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Sri_Lankan_Wedding.jpg" },
  },
  {
    src: "/gallery/kiribath.jpg",
    alt: "Squares of kiribath, Sri Lankan milk rice, served on a glass plate",
    caption: "Kiribath",
    credit: { author: "AntanO", licence: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Kiribath.jpg" },
  },
  {
    src: "/gallery/saree-bouquet.jpg",
    alt: "A teal and white saree with a matching bouquet",
    caption: "Saree and blooms",
    credit: { author: "M A Rangani", licence: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Sri_Lankan_bridesmaid_wearing_a_Kandyan_saree.jpg" },
  },
  {
    src: "/gallery/wedding-dancers.jpg",
    alt: "Ves dancers and drummers gathered at a wedding",
    caption: "Dancers and drummers",
    credit: { author: "Wildphotosapiens", licence: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Sri_Lankan_Wedding_Dancers.jpg" },
  },
  {
    src: "/gallery/lotus-flowers.jpg",
    alt: "Rows of pink lotus flowers in buckets",
    caption: "Lotus blooms",
    credit: { author: "Pierre André Leclercq", licence: "CC0", url: "https://commons.wikimedia.org/wiki/File:Kelaniya_Raja_Maha_Vihara%27_temple,_offerings_Sacred_Lotus_flowers.jpg" },
  },
  {
    src: "/gallery/kandyan-drummer.jpg",
    alt: "A Kandyan drummer playing a geta bera",
    caption: "The beat of the geta bera",
    credit: { author: "Idobi", licence: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Kandy_0948.jpg" },
  },
  {
    src: "/gallery/lotus-bloom.jpg",
    alt: "A hand holding a white lotus bud beside the water",
    caption: "A single lotus",
    credit: { author: "Peter van der Sluijs", licence: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Lotus_flower_Sri_Lanka.JPG" },
  },
  {
    src: "/gallery/drum.jpg",
    alt: "A drummer in traditional Kandyan dress",
    caption: "Kandyan drumming",
    credit: { author: "Schnobby", licence: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Kandyan_dance_4.jpg" },
  },
];

export function pickGallery(offset: number): GalleryImage[] {
  const n = WEDDING_PHOTOS.length;
  return Array.from({ length: 8 }, (_, i) => {
    const p = WEDDING_PHOTOS[(offset + i) % n];
    return { ...p };
  });
}

// ─── Agenda builders ─────────────────────────────────────────────────────────

/** Sinhala Buddhist Poruwa ceremony — morning rites + evening reception */
function buildPoruwaAgenda(venue: string): AgendaItem[] {
  return [
    {
      time: "9:00 AM",
      title: "Guest arrival & welcome",
      description:
        "Arrive to the sound of traditional Kandyan drumming and a warm reception by both families.",
      location: venue,
    },
    {
      time: "10:15 AM",
      title: "Poruwa ceremony",
      description:
        "The auspicious nekath time — the couple exchange vows on the beautifully decorated Poruwa platform.",
    },
    {
      time: "11:00 AM",
      title: "Oil lamp & kiribath",
      description:
        "Lighting of the traditional oil lamp, binding of fingers with golden thread, and the milk rice ritual.",
    },
    {
      time: "12:00 PM",
      title: "Traditional luncheon",
      description:
        "A sumptuous Sri Lankan feast — rice and curry, kiribath, kavum, kokis, and traditional sweets.",
      location: "Banquet hall",
    },
    {
      time: "6:00 PM",
      title: "Evening reception",
      description:
        "Welcome back for cocktails, speeches, and the couple's grand entrance into the evening.",
      location: venue,
    },
    {
      time: "7:30 PM",
      title: "Dinner & cake cutting",
      description:
        "Sit-down dinner service followed by the ceremonial cake cutting and first dance.",
    },
    {
      time: "9:30 PM",
      title: "Dancing & celebration",
      description: "Live music, dancing, and a night to remember — stay as long as you like.",
    },
  ];
}

/** Grand hotel Sinhala wedding with homecoming */
function buildGrandPoruwaAgenda(venue: string): AgendaItem[] {
  return [
    {
      time: "9:30 AM",
      title: "Guest arrival",
      description:
        "Be welcomed with Kandyan drumming, Ves dancers, and garlands of jasmine and lotus.",
      location: venue,
    },
    {
      time: "10:30 AM",
      title: "Poruwa ceremony",
      description:
        "The sacred Poruwa ceremony at the auspicious time, conducted by the Kapuwa with chanting and ritual.",
    },
    {
      time: "11:15 AM",
      title: "Blessings & kiribath",
      description:
        "Oil lamp lighting, gold thread binding, kiribath cutting, and blessings showered by both families.",
    },
    {
      time: "1:00 PM",
      title: "Grand luncheon",
      description:
        "A lavish Sri Lankan buffet — a culinary journey from the coast to the hill country.",
      location: "Crystal ballroom",
    },
    {
      time: "4:00 PM",
      title: "Homecoming ceremony",
      description:
        "The bride is welcomed into her new home with traditional rituals, candles, and heartfelt blessings.",
    },
    {
      time: "7:00 PM",
      title: "Evening reception",
      description: "Cocktails, toasts, and the couple's first dance to open the grand evening.",
      location: "Grand terrace",
    },
    {
      time: "8:00 PM",
      title: "Dinner & entertainment",
      description: "Gourmet dinner service, live orchestra, and the ceremonial cake cutting.",
    },
    {
      time: "10:00 PM",
      title: "Dancing & celebration",
      description: "Live DJ set — the night is just beginning.",
    },
  ];
}

/** Kandyan hill-country wedding */
function buildKandyanAgenda(venue: string): AgendaItem[] {
  return [
    {
      time: "9:00 AM",
      title: "Arrival at the hills",
      description:
        "Welcome to Kandy — arrive to Kandyan drumming, Ves dancers, and fresh king coconut.",
      location: venue,
    },
    {
      time: "10:00 AM",
      title: "Kandyan Poruwa ceremony",
      description:
        "The couple exchange vows on the Poruwa amid traditional music, chanting, and incense.",
    },
    {
      time: "11:00 AM",
      title: "Oil lamp & kiribath",
      description:
        "Lighting of the oil lamp, gold thread ceremony, and cutting of kiribath — a sweet start.",
    },
    {
      time: "12:30 PM",
      title: "Traditional luncheon",
      description:
        "Authentic Kandyan cuisine — rice and curry, pol sambol, and an array of traditional sweetmeats.",
      location: "Garden pavilion",
    },
    {
      time: "5:30 PM",
      title: "Sunset cocktails",
      description:
        "Watch the sun dip over the misty hills with drinks on the upper terrace.",
      location: "Hilltop terrace",
    },
    {
      time: "7:00 PM",
      title: "Evening reception & dinner",
      description:
        "Candlelit dinner with Kandyan cultural performances and live acoustic music.",
    },
    {
      time: "9:30 PM",
      title: "Celebration & dancing",
      description: "Dance under the stars with the cool hill-country breeze all around you.",
    },
  ];
}

/** Hindu Tamil Thali ceremony */
function buildHinduAgenda(venue: string): AgendaItem[] {
  return [
    {
      time: "7:30 AM",
      title: "Nalangu ceremony",
      description:
        "A joyful pre-wedding ritual with turmeric, playful songs, and traditions between the two families.",
      location: venue,
    },
    {
      time: "10:00 AM",
      title: "Thali ceremony",
      description:
        "The sacred tying of the Thali (mangalsutra) at the auspicious muhurtham time.",
    },
    {
      time: "11:30 AM",
      title: "Saptapadi — seven steps",
      description:
        "The couple walk seven steps together, each step a sacred vow and shared promise for life.",
    },
    {
      time: "12:30 PM",
      title: "Wedding luncheon",
      description:
        "Traditional banana-leaf lunch — a feast of rice, curries, rasam, and payasam.",
      location: "Dining pavilion",
    },
    {
      time: "6:00 PM",
      title: "Evening reception",
      description:
        "An elegant evening celebration for family, friends, and colleagues.",
      location: venue,
    },
    {
      time: "7:30 PM",
      title: "Dinner & cultural programme",
      description:
        "Dinner service with classical Carnatic music and a Bharatanatyam performance.",
    },
    {
      time: "9:30 PM",
      title: "Dancing & farewell",
      description: "Celebrate into the night — Kollywood hits and timeless classics.",
    },
  ];
}

/** Western evening ceremony */
function buildEveningAgenda(venue: string): AgendaItem[] {
  return [
    {
      time: "3:00 PM",
      title: "Guest arrival",
      description: "Arrive and be seated — welcome drinks and canapés are on us.",
      location: venue,
    },
    {
      time: "3:30 PM",
      title: "Wedding ceremony",
      description: "The ceremony begins — exchange of vows, rings, and the first kiss.",
    },
    {
      time: "4:15 PM",
      title: "Cocktail hour & photos",
      description:
        "Mingle on the terrace while we capture the memories of the day.",
      location: "Terrace garden",
    },
    {
      time: "6:30 PM",
      title: "Reception dinner",
      description:
        "Doors open for the dinner reception — find your name at your table.",
      location: "Grand ballroom",
    },
    {
      time: "8:00 PM",
      title: "Speeches & cake cutting",
      description:
        "Heartfelt words from family and friends, followed by the ceremonial cake.",
    },
    {
      time: "9:00 PM",
      title: "Dancing & celebration",
      description: "The dance floor is yours — celebrate until midnight.",
    },
  ];
}

/** Galle/coastal Sri Lankan wedding */
function buildCoastalAgenda(venue: string): AgendaItem[] {
  return [
    {
      time: "9:00 AM",
      title: "Morning arrival",
      description:
        "Arrive at the coast — sea breeze, frangipani garlands, and a warm welcome awaiting.",
      location: venue,
    },
    {
      time: "10:00 AM",
      title: "Poruwa ceremony",
      description:
        "An intimate Poruwa ceremony overlooking the Indian Ocean at the auspicious time.",
    },
    {
      time: "11:00 AM",
      title: "Blessings & kiribath",
      description:
        "Oil lamp, gold thread, and kiribath ceremony with both families gathered close.",
    },
    {
      time: "12:30 PM",
      title: "Seaside luncheon",
      description:
        "A fresh seafood and Sri Lankan buffet feast with ocean views — a feast for all senses.",
      location: "Beachside pavilion",
    },
    {
      time: "5:00 PM",
      title: "Sunset hour",
      description:
        "Gather on the beach as the sun melts into the horizon — a golden moment to share.",
      location: "Beach terrace",
    },
    {
      time: "7:00 PM",
      title: "Evening reception & dinner",
      description:
        "Candlelit dinner on the terrace with the sound of the ocean and live guitar.",
    },
    {
      time: "9:30 PM",
      title: "Celebration & dancing",
      description: "Dance barefoot on the beach — a night you'll never forget.",
    },
  ];
}

/** Open-air garden morning wedding */
function buildGardenAgenda(venue: string): AgendaItem[] {
  return [
    {
      time: "8:30 AM",
      title: "Morning arrival",
      description:
        "Arrive as the garden awakens — fresh blooms, birdsong, and a warm herbal welcome tea.",
      location: venue,
    },
    {
      time: "9:30 AM",
      title: "Garden ceremony",
      description:
        "An intimate outdoor ceremony beneath a floral arch, surrounded by the beauty of nature.",
    },
    {
      time: "10:30 AM",
      title: "Kiribath & blessings",
      description:
        "A heartfelt milk rice ritual and family blessings in the garden shade.",
    },
    {
      time: "12:00 PM",
      title: "Garden luncheon",
      description:
        "Alfresco dining — a rustic spread of Sri Lankan flavours on beautifully set garden tables.",
      location: "Garden terrace",
    },
    {
      time: "5:30 PM",
      title: "Golden hour cocktails",
      description:
        "Light refreshments as the garden glows in the late afternoon sun.",
      location: "Lawn terrace",
    },
    {
      time: "7:00 PM",
      title: "Evening reception & dinner",
      description:
        "Candlelit tables under the stars, live acoustic guitar, and a night to treasure.",
    },
    {
      time: "9:30 PM",
      title: "Dancing & farewell",
      description: "Celebrate under fairy lights until the stars say goodnight.",
    },
  ];
}

/** Rooftop / sky-view evening wedding */
function buildRooftopAgenda(venue: string): AgendaItem[] {
  return [
    {
      time: "4:30 PM",
      title: "Guest arrival",
      description:
        "Arrive as the city lights begin to glow — welcome cocktails on the rooftop terrace.",
      location: venue,
    },
    {
      time: "5:00 PM",
      title: "Sunset ceremony",
      description:
        "Vows exchanged as the sun melts into the horizon — an unforgettable backdrop.",
    },
    {
      time: "5:45 PM",
      title: "Cocktail hour & photographs",
      description:
        "Mingle with loved ones under the open sky while we capture every golden moment.",
      location: "Sky lounge",
    },
    {
      time: "7:30 PM",
      title: "Reception dinner",
      description:
        "Dinner under the stars with a panoramic city skyline as your backdrop.",
      location: "Rooftop terrace",
    },
    {
      time: "9:00 PM",
      title: "Speeches & cake cutting",
      description:
        "Heartfelt toasts from those who love you most, followed by the ceremonial cake.",
    },
    {
      time: "10:00 PM",
      title: "Dancing & celebration",
      description: "Dance the night away with the city sparkling all around you.",
    },
  ];
}

/** Intimate villa / boutique resort wedding */
function buildVillaAgenda(venue: string): AgendaItem[] {
  return [
    {
      time: "10:00 AM",
      title: "Guest arrival & welcome",
      description:
        "Arrive at the villa — cool drinks, soft music, and warmth from both families.",
      location: venue,
    },
    {
      time: "11:00 AM",
      title: "Intimate ceremony",
      description:
        "A private, heartfelt ceremony with only those closest to the couple.",
    },
    {
      time: "12:00 PM",
      title: "Champagne brunch",
      description:
        "Celebrate with a leisurely poolside brunch — Sri Lankan and continental favourites.",
      location: "Pool terrace",
    },
    {
      time: "4:00 PM",
      title: "Afternoon tea & relaxation",
      description:
        "Unwind with high tea and laughter in the gardens.",
    },
    {
      time: "7:00 PM",
      title: "Dinner & dancing",
      description:
        "An elegant sit-down dinner followed by dancing well into the night.",
      location: "Grand villa hall",
    },
    {
      time: "10:00 PM",
      title: "Bonfire & farewell",
      description: "Gather around the bonfire for stories, toasts, and warm goodbyes.",
    },
  ];
}

/** Minimal modern Sri Lankan wedding */
function buildModernAgenda(venue: string): AgendaItem[] {
  return [
    {
      time: "3:30 PM",
      title: "Guest arrival",
      description: "Arrive to a welcome cocktail and soft acoustic background music.",
      location: venue,
    },
    {
      time: "4:00 PM",
      title: "Ceremony",
      description:
        "A contemporary ceremony blending modern vows with a touch of traditional Sri Lankan ritual.",
    },
    {
      time: "4:45 PM",
      title: "Cocktail hour",
      description: "Light bites, photography, and catching up with loved ones.",
      location: "Lounge terrace",
    },
    {
      time: "6:30 PM",
      title: "Reception dinner",
      description:
        "An intimate sit-down dinner — modern Sri Lankan cuisine with a global twist.",
      location: "Private dining room",
    },
    {
      time: "8:00 PM",
      title: "Cake & speeches",
      description: "A short programme of toasts, the ceremonial cake, and the first dance.",
    },
    {
      time: "9:00 PM",
      title: "Dancing",
      description: "The rest of the evening is yours — dance, laugh, and celebrate.",
    },
  ];
}

// ─── Templates ───────────────────────────────────────────────────────────────

export const WEDDING_TEMPLATES: Record<number, WeddingTheme> = {
  1: {
    templateId: 1,
    name: "Classic",
    colors: {
      background: "#faf8f5",
      foreground: "#1c1917",
      accent: "#b8860b",
      accentText: "#856108",
      onAccent: "#ffffff",
      muted: "#6c6661",
      surface: "#fffefb",
      border: "#d4af37",
    },
    fonts: { headingVar: "--font-playfair", bodyVar: "--font-lora" },
  },
  2: {
    templateId: 2,
    name: "Modern",
    colors: {
      background: "#fafafa",
      foreground: "#0a0a0a",
      accent: "#404040",
      accentText: "#404040",
      onAccent: "#ffffff",
      muted: "#626262",
      surface: "#ffffff",
      border: "#e5e5e5",
    },
    fonts: { headingVar: "--font-inter", bodyVar: "--font-inter" },
  },
  3: {
    templateId: 3,
    name: "Floral",
    colors: {
      background: "#fdf2f8",
      foreground: "#831843",
      accent: "#be185d",
      accentText: "#b9175b",
      onAccent: "#ffffff",
      muted: "#9d174d",
      surface: "#fff1f2",
      border: "#fbcfe8",
    },
    fonts: { headingVar: "--font-great-vibes", bodyVar: "--font-cormorant" },
  },
  4: {
    templateId: 4,
    name: "Art Deco",
    colors: {
      background: "#0c0a09",
      foreground: "#fafaf9",
      accent: "#d4af37",
      accentText: "#d4af37",
      onAccent: "#0c0a09",
      muted: "#a8a29e",
      surface: "#1c1917",
      border: "#d4af37",
    },
    fonts: { headingVar: "--font-cinzel", bodyVar: "--font-jost" },
  },
  5: {
    templateId: 5,
    name: "Rustic",
    colors: {
      background: "#f5f0e6",
      foreground: "#422006",
      accent: "#92400e",
      accentText: "#92400e",
      onAccent: "#ffffff",
      muted: "#78350f",
      surface: "#fef3c7",
      border: "#a16207",
    },
    fonts: { headingVar: "--font-libre-baskerville", bodyVar: "--font-caveat" },
  },
  6: {
    templateId: 6,
    name: "Ocean",
    colors: {
      background: "#f0f9ff",
      foreground: "#0c4a6e",
      accent: "#0284c7",
      accentText: "#02669a",
      onAccent: "#ffffff",
      muted: "#03669c",
      surface: "#e0f2fe",
      border: "#7dd3fc",
    },
    fonts: { headingVar: "--font-outfit", bodyVar: "--font-dm-sans" },
  },
  7: {
    templateId: 7,
    name: "Sunset",
    colors: {
      background: "#fff7ed",
      foreground: "#431407",
      accent: "#ea580c",
      accentText: "#a93f09",
      onAccent: "#ffffff",
      muted: "#9a3412",
      surface: "#ffedd5",
      border: "#fdba74",
    },
    fonts: { headingVar: "--font-fraunces", bodyVar: "--font-nunito" },
  },
  8: {
    templateId: 8,
    name: "Royal",
    colors: {
      background: "#1e1b4b",
      foreground: "#e0e7ff",
      accent: "#c4b5fd",
      accentText: "#c4b5fd",
      onAccent: "#1e1b4b",
      muted: "#aab8fc",
      surface: "#312e81",
      border: "#818cf8",
    },
    fonts: { headingVar: "--font-cormorant", bodyVar: "--font-cormorant" },
  },
  9: {
    templateId: 9,
    name: "Minimal Luxe",
    colors: {
      background: "#fafafa",
      foreground: "#171717",
      accent: "#525252",
      accentText: "#525252",
      onAccent: "#ffffff",
      muted: "#646464",
      surface: "#ffffff",
      border: "#d4d4d4",
    },
    fonts: { headingVar: "--font-syne", bodyVar: "--font-dm-sans" },
  },
  10: {
    templateId: 10,
    name: "Garden",
    colors: {
      background: "#f0fdf4",
      foreground: "#14532d",
      accent: "#15803d",
      accentText: "#127136",
      onAccent: "#ffffff",
      muted: "#166534",
      surface: "#dcfce7",
      border: "#86efac",
    },
    fonts: { headingVar: "--font-parisienne", bodyVar: "--font-lora" },
  },
  11: {
    templateId: 11,
    name: "Sage & Blush",
    colors: {
      background: "#f4f5f0",
      foreground: "#2a3428",
      accent: "#c07888",
      accentText: "#9b485b",
      onAccent: "#ffffff",
      muted: "#586657",
      surface: "#eef1e9",
      border: "#adc4a0",
    },
    fonts: { headingVar: "--font-parisienne", bodyVar: "--font-cormorant" },
  },
  12: {
    templateId: 12,
    name: "Celestial",
    colors: {
      background: "#060b18",
      foreground: "#dde4f5",
      accent: "#c8b86a",
      accentText: "#c8b86a",
      onAccent: "#060b18",
      muted: "#8898c0",
      surface: "#0d1428",
      border: "#3a5090",
    },
    fonts: { headingVar: "--font-cinzel", bodyVar: "--font-cormorant" },
  },
  13: {
    templateId: 13,
    name: "Ivory & Petal",
    colors: {
      background: "#fffaf8",
      foreground: "#281820",
      accent: "#d05870",
      accentText: "#b7344e",
      onAccent: "#ffffff",
      muted: "#7f5a68",
      surface: "#fff5f4",
      border: "#f0c0c8",
    },
    fonts: { headingVar: "--font-cormorant", bodyVar: "--font-outfit" },
  },
  14: {
    templateId: 14,
    name: "Velvet Noir",
    colors: {
      background: "#180810",
      foreground: "#f5eae0",
      accent: "#d4af37",
      accentText: "#d4af37",
      onAccent: "#180810",
      muted: "#c09888",
      surface: "#24101a",
      border: "#7a3858",
    },
    fonts: { headingVar: "--font-fraunces", bodyVar: "--font-lora" },
  },
  15: {
    templateId: 15,
    name: "Boho Gold",
    colors: {
      background: "#fdf5e2",
      foreground: "#3b2808",
      accent: "#c47c20",
      accentText: "#8d5917",
      onAccent: "#ffffff",
      muted: "#865d2f",
      surface: "#fef8eb",
      border: "#dfa040",
    },
    fonts: { headingVar: "--font-great-vibes", bodyVar: "--font-nunito" },
  },
};

// ─── Couples ─────────────────────────────────────────────────────────────────

export const MOCK_COUPLES: CoupleInvite[] = [
  {
    slug: "supun-thilini",
    partnerARole: "groom",
    partnerBRole: "bride",
    hosts: "Mr. & Mrs. Sunil Perera",
    maxGuests: 4,
    partnerA: "Supun",
    partnerB: "Thilini",
    date: "Saturday, December 5, 2026",
    venue: "Galadari Hotel, Colombo",
    templateId: 1,
    gallery: pickGallery(0),
    agenda: buildPoruwaAgenda("Galadari Hotel, Colombo"),
    rsvpPin: "1426",
  },
  {
    slug: "kasun-dilrukshi",
    partnerARole: "groom",
    partnerBRole: "bride",
    hosts: "Mr. & Mrs. Ranjith Fernando",
    maxGuests: 2,
    partnerA: "Kasun",
    partnerB: "Dilrukshi",
    date: "Saturday, December 12, 2026",
    venue: "Cinnamon Grand, Colombo",
    templateId: 2,
    gallery: pickGallery(2),
    agenda: buildModernAgenda("Cinnamon Grand, Colombo"),
    rsvpPin: "2808",
  },
  {
    slug: "damsarani-supun",
    partnerARole: "bride",
    partnerBRole: "groom",
    hosts: "Mr. & Mrs. Gamini Jayasinghe",
    maxGuests: 5,
    partnerA: "Damsarani",
    partnerB: "Supun",
    date: "Sunday, December 6, 2026",
    venue: "Galadari Hotel, Colombo",
    templateId: 3,
    gallery: pickGallery(4),
    agenda: buildPoruwaAgenda("Hotel Janro, Dompe"),
    rsvpPin: "3920",
  },
  {
    slug: "nuwan-sachini",
    partnerARole: "groom",
    partnerBRole: "bride",
    hosts: "Mr. & Mrs. Asoka Bandara",
    maxGuests: 4,
    partnerA: "Nuwan",
    partnerB: "Sachini",
    date: "Saturday, December 19, 2026",
    venue: "Earl's Regency, Kandy",
    templateId: 4,
    gallery: pickGallery(1),
    agenda: buildKandyanAgenda("Earl's Regency, Kandy"),
    rsvpPin: "4010",
  },
  {
    slug: "ishara-chamara",
    partnerARole: "bride",
    partnerBRole: "groom",
    hosts: "Mr. & Mrs. Lalith Wickramasinghe",
    maxGuests: 6,
    partnerA: "Ishara",
    partnerB: "Chamara",
    date: "Sunday, December 13, 2026",
    venue: "Heritance Kandalama, Dambulla",
    templateId: 5,
    gallery: pickGallery(5),
    agenda: buildKandyanAgenda("Heritance Kandalama, Dambulla"),
    rsvpPin: "5503",
  },
  {
    slug: "dinesh-priyanka",
    partnerARole: "groom",
    partnerBRole: "bride",
    hosts: "Mr. & Mrs. Mahinda de Silva",
    maxGuests: 4,
    partnerA: "Dinesh",
    partnerB: "Priyanka",
    date: "Saturday, December 26, 2026",
    venue: "Jetwing Lighthouse, Galle",
    templateId: 6,
    gallery: pickGallery(3),
    agenda: buildCoastalAgenda("Jetwing Lighthouse, Galle"),
    rsvpPin: "6718",
  },
  {
    slug: "roshan-hansika",
    partnerARole: "groom",
    partnerBRole: "bride",
    hosts: "Mr. & Mrs. Nihal Gunawardena",
    maxGuests: 3,
    partnerA: "Roshan",
    partnerB: "Hansika",
    date: "Friday, December 4, 2026",
    venue: "Mount Lavinia Hotel, Colombo",
    templateId: 7,
    gallery: pickGallery(6),
    agenda: buildPoruwaAgenda("Mount Lavinia Hotel, Colombo"),
    rsvpPin: "7611",
  },
  {
    slug: "asela-manasha",
    partnerARole: "groom",
    partnerBRole: "bride",
    hosts: "Mr. & Mrs. Upali Dissanayake",
    maxGuests: 5,
    partnerA: "Asela",
    partnerB: "Manasha",
    date: "Saturday, December 5, 2026",
    venue: "Shangri-La, Colombo",
    templateId: 8,
    gallery: pickGallery(7),
    agenda: buildGrandPoruwaAgenda("Shangri-La, Colombo"),
    rsvpPin: "8012",
  },
  {
    slug: "tharaka-sandali",
    partnerARole: "groom",
    partnerBRole: "bride",
    hosts: "Mr. & Mrs. Sarath Amarasinghe",
    maxGuests: 2,
    partnerA: "Tharaka",
    partnerB: "Sandali",
    date: "Sunday, December 20, 2026",
    venue: "Waters Edge, Battaramulla",
    templateId: 9,
    gallery: pickGallery(8),
    agenda: buildEveningAgenda("Waters Edge, Battaramulla"),
    rsvpPin: "9512",
  },
  {
    slug: "pasan-hiruni",
    partnerARole: "groom",
    partnerBRole: "bride",
    hosts: "Mr. & Mrs. Priyantha Rajapaksa",
    maxGuests: 6,
    partnerA: "Pasan",
    partnerB: "Hiruni",
    date: "Saturday, December 12, 2026",
    venue: "Amaya Hills, Kandy",
    templateId: 10,
    gallery: pickGallery(9),
    agenda: buildKandyanAgenda("Amaya Hills, Kandy"),
    rsvpPin: "1028",
  },
  {
    slug: "chamari-dilantha",
    partnerARole: "bride",
    partnerBRole: "groom",
    hosts: "Mr. & Mrs. Kamal Senanayake",
    maxGuests: 4,
    partnerA: "Chamari",
    partnerB: "Dilantha",
    date: "Sunday, December 27, 2026",
    venue: "Brief Garden, Beruwala",
    templateId: 11,
    gallery: pickGallery(10),
    agenda: buildGardenAgenda("Brief Garden, Beruwala"),
    rsvpPin: "2205",
  },
  {
    slug: "ravindu-amaya",
    partnerARole: "groom",
    partnerBRole: "bride",
    hosts: "Mr. & Mrs. Ajith Weerasinghe",
    maxGuests: 4,
    partnerA: "Ravindu",
    partnerB: "Amaya",
    date: "Friday, December 11, 2026",
    venue: "Hilton Colombo Residencies",
    templateId: 12,
    gallery: pickGallery(11),
    agenda: buildRooftopAgenda("Hilton Colombo Residencies"),
    rsvpPin: "3716",
  },
  {
    slug: "kavindi-shehan",
    partnerARole: "bride",
    partnerBRole: "groom",
    hosts: "Mr. & Mrs. Rohan Herath",
    maxGuests: 3,
    partnerA: "Kavindi",
    partnerB: "Shehan",
    date: "Saturday, December 19, 2026",
    venue: "Anantara Peace Haven, Tangalle",
    templateId: 13,
    gallery: pickGallery(12),
    agenda: buildVillaAgenda("Anantara Peace Haven, Tangalle"),
    rsvpPin: "4425",
  },
  {
    slug: "malinda-sithara",
    partnerARole: "groom",
    partnerBRole: "bride",
    hosts: "Mr. & Mrs. Nimal Wijeratne",
    maxGuests: 5,
    partnerA: "Malinda",
    partnerB: "Sithara",
    date: "Saturday, December 26, 2026",
    venue: "Galle Face Hotel, Colombo",
    templateId: 14,
    gallery: pickGallery(13),
    agenda: buildGrandPoruwaAgenda("Galle Face Hotel, Colombo"),
    rsvpPin: "5211",
  },
  {
    slug: "thilina-devindi",
    partnerARole: "groom",
    partnerBRole: "bride",
    hosts: "Mr. & Mrs. Sisira Ekanayake",
    maxGuests: 4,
    partnerA: "Thilina",
    partnerB: "Devindi",
    date: "Sunday, December 6, 2026",
    venue: "Cinnamon Lodge, Habarana",
    templateId: 15,
    gallery: pickGallery(14),
    agenda: buildGardenAgenda("Cinnamon Lodge, Habarana"),
    rsvpPin: "6018",
  },
  {
    slug: "chamara-nimesha",
    partnerARole: "groom",
    partnerBRole: "bride",
    hosts: "Mr. & Mrs. Anura Ratnayake",
    maxGuests: 4,
    partnerA: "Chamara",
    partnerB: "Nimesha",
    date: "Saturday, December 5, 2026",
    venue: "Cinnamon Grand, Colombo",
    templateId: 3,
    gallery: pickGallery(0),
    agenda: buildPoruwaAgenda("Cinnamon Grand, Colombo"),
    rsvpPin: "7212",
  },
];

const slugMap = new Map(MOCK_COUPLES.map((c) => [c.slug, c]));

export function getCoupleBySlug(slug: string): CoupleInvite | undefined {
  // Check mock data first (for demo couples)
  return slugMap.get(slug);
}

export async function getCoupleBySlugFromDb(slug: string): Promise<CoupleInvite | undefined> {
  try {
    const url = `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/api/couples?slug=${slug}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) {
      console.error(`Failed to fetch couple ${slug}: ${res.status}`);
      return undefined;
    }

    const data = await res.json();
    if (data.couple) {
      const couple = data.couple;
      // Convert database format to CoupleInvite format
      return {
        slug: couple.slug,
        partnerA: couple.partner_a,
        partnerB: couple.partner_b,
        date: couple.date,
        venue: couple.venue,
        venueMapUrl: couple.venue_map_url ?? undefined,
        templateId: couple.template_id,
        gallery: pickGallery(hashSlug(couple.slug)),
        agenda: buildDefaultAgenda(couple.venue),
        rsvpPin: couple.rsvp_pin,
      };
    }
    console.error(`No couple data returned for ${slug}`);
    return undefined;
  } catch (err) {
    console.error(`Error fetching couple ${slug}:`, err);
    return undefined;
  }
}

/** Link that opens the venue in Google Maps (app on mobile, web on desktop). */
export function getVenueMapsLink(couple: Pick<CoupleInvite, "venue" | "venueMapUrl">): string {
  return (
    couple.venueMapUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(couple.venue)}`
  );
}

/** Keyless Google Maps embed URL for an iframe, searched by venue name. */
export function getVenueEmbedUrl(venue: string): string {
  return `https://maps.google.com/maps?q=${encodeURIComponent(venue)}&z=15&output=embed`;
}

export function hashSlug(slug: string): number {
  let hash = 0;
  for (let i = 0; i < slug.length; i++) {
    hash = ((hash << 5) - hash) + slug.charCodeAt(i);
    hash = hash & hash;
  }
  return Math.abs(hash) % 16;
}

export function buildDefaultAgenda(venue: string): AgendaItem[] {
  return [
    {
      time: "9:00 AM",
      title: "Guest arrival & welcome",
      description: "Arrive and be welcomed with refreshments.",
      location: venue,
    },
    {
      time: "10:30 AM",
      title: "Ceremony",
      description: "The main ceremony begins.",
    },
    {
      time: "12:00 PM",
      title: "Reception lunch",
      description: "Join us for a delicious meal.",
      location: venue,
    },
    {
      time: "6:00 PM",
      title: "Evening reception",
      description: "Return for cocktails and celebration.",
      location: venue,
    },
    {
      time: "7:30 PM",
      title: "Dinner & entertainment",
      description: "Dinner service with entertainment.",
    },
    {
      time: "9:30 PM",
      title: "Dancing & celebration",
      description: "Dance the night away with loved ones.",
    },
  ];
}

export function getThemeForTemplateId(id: number): WeddingTheme | undefined {
  return WEDDING_TEMPLATES[id];
}

/** Safely decode invitee name from query (handles %20, +, unicode). */
export function decodeInviteParam(raw: string | string[] | undefined): string {
  if (raw === undefined) return "Guest";
  const first = Array.isArray(raw) ? raw[0] : raw;
  if (!first || first.trim() === "") return "Guest";
  try {
    return decodeURIComponent(first.replace(/\+/g, " "));
  } catch {
    return first.replace(/\+/g, " ");
  }
}
