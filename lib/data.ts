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
  /** CSS object-position, to keep the subject in frame when cropped. Defaults to the centre. */
  position?: string;
  /** `edits` records what was changed; the original ten were "cropped and resized". */
  credit?: { author: string; licence: string; url: string; edits?: string };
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
  /** Language of the invitation's standard copy. Defaults to English. */
  locale?: "en" | "si" | "ta";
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

// ─── Demo galleries ──────────────────────────────────────────────────────────

const shared = (name: string) => ({ ...WEDDING_PHOTOS.find((p) => p.src === `/gallery/${name}.jpg`)! });

const commons = (file: string, author: string, licence = "CC BY-SA 4.0") => ({
  author,
  licence,
  url: `https://commons.wikimedia.org/wiki/File:${file}`,
  edits: "resized and compressed",
});

const photo = (
  src: string,
  alt: string,
  caption: string,
  position: string,
  author: string,
  licence: string,
  url: string,
): GalleryImage => ({ src, alt, caption, position, credit: { author, licence, url, edits: "resized and compressed" } });

/** Demos with their own photo list. Database weddings use pickGallery instead. */
const OCEAN_GALLERY: GalleryImage[] = [
  {
    src: "/gallery/ocean/galle-fort-lighthouse.jpg",
    alt: "The white Galle Fort lighthouse beside coconut palms, above a stone rampart under a blue sky",
    caption: "Galle Fort lighthouse",
    position: "80% 50%",
    credit: commons("Lighthouse_Galle,_Sri_Lanka.jpg", "Samal Nadeeshan"),
  },
  // Waiting for a licensed beach wedding setup.
  shared("kiribath"),
  {
    src: "/gallery/ocean/mirissa-coast-palm.jpg",
    alt: "A tall coconut palm above a turquoise bay with rocks and a small sandy beach",
    caption: "The south coast at Mirissa",
    position: "15% 50%",
    credit: commons("Mirissa_sea_2.jpg", "Thedani Karasnagoda"),
  },
  {
    src: "/gallery/ocean/frangipani-cluster.jpg",
    alt: "A cluster of white frangipani flowers with yellow centres against a pale sky",
    caption: "Frangipani",
    position: "50% 48%",
    credit: commons("Frangipani_Flowers_(95414).jpg", "NRKP97"),
  },
  // Waiting for a licensed seaside table.
  shared("kandyan-drummer"),
  {
    src: "/gallery/ocean/ambalangoda-beach-sunset.jpg",
    alt: "The sun setting over the sea beyond a palm-fringed beach, with small figures at the water's edge",
    caption: "Sunset at Ambalangoda",
    position: "80% 50%",
    credit: commons("Beach_Sunset_Ambalangoda.jpg", "Anuksanjay"),
  },
];

// ─── Per-demo photos (generated list; see credits for each source) ────────────

const SUPUN_THILINI_GALLERY: GalleryImage[] = [
  shared("poruwa-ceremony"),
  shared("kandyan-attire"),
  photo("/gallery/classic/lit-oil-lamp.jpg", "A small oil lamp with a steady flame in a brass dish", "A lit oil lamp", "40% 45%", "BRPever", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:A_lit_Diyo.jpg"),
  shared("kiribath"),
  photo("/gallery/classic/white-rose-bouquet.jpg", "A bridal bouquet of pale green and white roses with a broad green leaf, on a white cloth", "A white and green bouquet", "50% 72%", "Vimukthi", "CC BY-SA 3.0", "https://commons.wikimedia.org/wiki/File:White_rose_bridal_bouquet.jpg"),
  photo("/gallery/classic/grand-ballroom.jpg", "A hotel ballroom laid with round banquet tables on a blue patterned carpet", "An elegant ballroom", "50% 60%", "Paradisus Bali", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Puri_Bali_Grand_Ballroom_at_Paradisus_by_Meli%C3%A1_Bali.jpg"),
];

const KASUN_DILRUKSHI_GALLERY: GalleryImage[] = [
  photo("/gallery/modern/cinnamon-grand-reception.jpg", "The reception lobby of Cinnamon Grand, Colombo, with red armchairs and a marble floor", "Cinnamon Grand, Colombo", "50% 60%", "AndyDearden", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Cinnamon_Grand,_Colombo,_Reception.jpg"),
  photo("/gallery/modern/reception-tables.jpg", "Round banquet tables set with plates, glasses and navy gift boxes", "Reception tables", "50% 50%", "World Travel & Tourism Council", "CC BY 2.0", "https://commons.wikimedia.org/wiki/File:World_Travel_and_Tourism_Council_-_ExCom_Reception_%26_Meeting_Marble_Hall_Ayuntamiento_(34)_(52018756721).jpg"),
  photo("/gallery/modern/pastel-bouquet.jpg", "A bridal bouquet of pink, cream and green blooms held in two hands, one wearing a ring", "A soft bouquet", "50% 60%", "Tamara Menzi", "CC0", "https://commons.wikimedia.org/wiki/File:Bridal_bouquet_(Unsplash).jpg"),
  photo("/gallery/modern/white-cake-flowers.jpg", "A three-tier white wedding cake with a few orange flowers on a round table", "A simple wedding cake", "50% 35%", "Mwinog2777", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Mazel_Tov!_Wedding_cake_in_the_time_of_corona.jpg"),
  photo("/gallery/modern/blue-cocktail.jpg", "A tall blue cocktail topped with fruit on a bar counter", "Cocktails", "50% 55%", "Petrdolomicky", "CC0", "https://commons.wikimedia.org/wiki/File:Cocktail_Blue_Lagoon_at_the_pitch_bar.jpg"),
  photo("/gallery/modern/wedding-rings.jpg", "Two wedding bands, one set with small stones, resting on a pale surface", "Wedding rings", "50% 62%", "JG16?", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Wedding_rings_-_14-02-11.jpg"),
];

const DAMSARANI_SUPUN_GALLERY: GalleryImage[] = [
  photo("/gallery/floral/pink-rose-bouquet.jpg", "A round bouquet of pink and white roses held in front of a grey dress", "A bouquet of pink roses", "50% 45%", "Steve Collis from Melbourne, Australia", "CC BY 2.0", "https://commons.wikimedia.org/wiki/File:Flowers_(5726047359).jpg"),
  photo("/gallery/floral/floral-arch.jpg", "An archway covered in colourful flowers at the entrance to a decorated space", "A floral arch", "50% 50%", "FB Celebrations", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Floral_decor.jpg"),
  photo("/gallery/floral/flower-poruwa.jpg", "Kandyan dancers walking toward a Poruwa decorated with flowers on a red carpet", "A flower-decked Poruwa", "50% 50%", "Chethikapri", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:The_Dance_to_welcome_the_bride.jpg"),
  photo("/gallery/floral/white-floral-centrepiece.jpg", "A table set with a white floral centrepiece, plates and glasses", "Table flowers", "50% 55%", "Bhullargraphic", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Legant_table_setting_with_white_floral_centerpiece.jpg"),
  photo("/gallery/floral/rose-petals.jpg", "Red and white rose petals scattered along a stone path", "Scattered petals", "30% 55%", "Lankiveil", "CC BY-SA 3.0 AU", "https://commons.wikimedia.org/wiki/File:Rose_Petals.jpeg"),
  photo("/gallery/modern/white-cake-flowers.jpg", "A three-tier white wedding cake with a few orange flowers on a round table", "A cake with flowers", "50% 35%", "Mwinog2777", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Mazel_Tov!_Wedding_cake_in_the_time_of_corona.jpg"),
];

const NUWAN_SACHINI_GALLERY: GalleryImage[] = [
  photo("/gallery/artdeco/gold-chandelier.jpg", "A large gold chandelier hung with crystal drops", "A crystal chandelier", "50% 40%", "Kny Design (derivative work by MagentaGreen)", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Crystal_Chandelier_Al_Ameen-Mosque_(retouched).jpg"),
  // Waiting for a licensed photo of the subject the brief names; keeps the sample rotation photo.
  pickGallery(1)[1],
  // Waiting for a licensed photo of the subject the brief names; keeps the sample rotation photo.
  pickGallery(1)[2],
  photo("/gallery/artdeco/champagne-flutes.jpg", "Four champagne flutes filled with sparkling wine", "Champagne", "50% 30%", "Waldo Jaquith", "CC BY-SA 2.0", "https://commons.wikimedia.org/wiki/File:Toasting_Champagne.jpg"),
  photo("/gallery/artdeco/gold-leaf-cake.jpg", "A two-tier white cake painted with gold leaves and topped with a couple figurine", "A tiered cake", "50% 45%", "Sr903", "CC BY-SA 3.0", "https://commons.wikimedia.org/wiki/File:Wedding_Cake_with_cake_topper.jpeg"),
  photo("/gallery/artdeco/green-hills.jpg", "Green hillside with coconut palms and banana plants under a cloudy sky", "Green hills", "50% 55%", "Sidanthafonseka", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:About_to_rain.jpg"),
];

const ISHARA_CHAMARA_GALLERY: GalleryImage[] = [
  photo("/gallery/rustic/kandalama-sunset.jpg", "The sun setting behind hills across Kandalama Lake", "Sunset over Kandalama Lake", "50% 55%", "Steve Weaver", "CC BY 2.0", "https://commons.wikimedia.org/wiki/File:Sun_setting_over_Kandalama_Lake,_Sri_Lanka.jpg"),
  photo("/gallery/rustic/jar-flowers-table.jpg", "A jar of dried and wild flowers on an outdoor wooden table", "Flowers on a wooden table", "50% 75%", "Shixart1985", "CC BY 2.0", "https://commons.wikimedia.org/wiki/File:Flower_arrangement_in_glass_jar_on_wooden_table_outdoors_near_a_building_in_natural_light.jpg"),
  photo("/gallery/rustic/wildflower-bouquet.jpg", "A loose bouquet of yellow, purple and orange wildflowers", "Wildflowers", "50% 50%", "Gerda Arendt", "CC0", "https://commons.wikimedia.org/wiki/File:Bouquet_of_wildflowers,_Ehrenbach.jpg"),
  photo("/gallery/rustic/candle-lantern.jpg", "A single candle burning inside a glass lantern at dusk, with a palm silhouetted behind", "Lanterns at dusk", "45% 50%", "PattayaPatrol", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:DFC_6178_A_lone_candle_flickers_inside_a_glass_lantern_as_dusk_settles_over_palm_trees_in_Rayong_Thailand.jpg"),
  photo("/gallery/rustic/macrame.jpg", "Close-up of golden macramé knotwork with long fringes", "Natural fibres", "50% 40%", "Unknown author", "CC BY 4.0", "https://commons.wikimedia.org/wiki/File:Textile_piece,_macram%C3%A9_(AM_16090-2).jpg"),
  photo("/gallery/rustic/garden-chairs.jpg", "White chairs set out in rows on a lawn for an outdoor ceremony", "Outdoor seating", "50% 60%", "Shixart1985", "CC BY 2.0", "https://commons.wikimedia.org/wiki/File:Chairs_are_neatly_arranged_in_a_garden_for_an_outdoor_wedding_ceremony.jpg"),
];

const ROSHAN_HANSIKA_GALLERY: GalleryImage[] = [
  photo("/gallery/sunset/orange-sunset.jpg", "An orange and peach sunset sky over the sea", "Sunset over the sea", "50% 85%", "SandaniWijerathne", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Colour_crash.jpg"),
  photo("/gallery/sunset/couple-silhouette.jpg", "Two people in silhouette walking hand in hand along a wet beach", "A couple in silhouette", "50% 55%", "DHANYA PAVITHRAN", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Silhouette,_Muzhappilangad_beach.jpg"),
  photo("/gallery/sunset/mount-lavinia-beach.jpg", "A thatched beach hut and tables on the sand at the Mount Lavinia Hotel beach", "Mount Lavinia beach", "40% 50%", "Kalaiarasy", "CC BY-SA 3.0", "https://commons.wikimedia.org/wiki/File:Mount_Lavinia_Hotel_Beach.jpg"),
  photo("/gallery/sunset/orange-roses.jpg", "A bouquet of orange and peach roses against a pale background", "Warm blooms", "50% 50%", "Melinda Pack", "CC0", "https://commons.wikimedia.org/wiki/File:Orange_rose_bouquet_(Unsplash).jpg"),
  photo("/gallery/rustic/candle-lantern.jpg", "A single candle burning inside a glass lantern at dusk, with a palm silhouetted behind", "Candles at dusk", "45% 50%", "PattayaPatrol", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:DFC_6178_A_lone_candle_flickers_inside_a_glass_lantern_as_dusk_settles_over_palm_trees_in_Rayong_Thailand.jpg"),
  photo("/gallery/sunset/string-lights.jpg", "Strings of lights glowing over an outdoor space after dark", "String lights", "50% 50%", "PattayaPatrol", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:DSCF0762_Twinkling_string_lights_illuminate_a_casual_outdoor_evening_scene_with_a_small_food_stall_a_few_parked_scooters_and_people_relaxing_at_tables_under_the_night_sky.jpg"),
];

const ASELA_MANASHA_GALLERY: GalleryImage[] = [
  shared("kandyan-attire"),
  photo("/gallery/royal/grand-hall.jpg", "A marble-floored hall with columns, chandeliers and a painted ceiling", "A grand ballroom", "50% 50%", "Armin Kleiner", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Venice,_San_Marco,_Napoleonic_Wing_(1810),_ballroom_2.jpg"),
  shared("wedding-dancers"),
  photo("/gallery/royal/gold-necklace.jpg", "A long gold necklace with fine decorative detail on a blue cloth", "Gold jewellery", "50% 80%", "Unknown author (see the file page)", "Public domain", "https://commons.wikimedia.org/wiki/File:Extendible_gold_necklace_with_two_clasps.jpg"),
  photo("/gallery/royal/ornate-poruwa.jpg", "A wedding stage decorated with white flowers and blue panels", "An ornate Poruwa", "50% 50%", "Dammika bandara herath", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Sri_lankan_traditional_wedding_decoration_01.jpg"),
  photo("/gallery/royal/white-tiered-cake.jpg", "A tall white tiered wedding cake on a table among palms", "A tiered cake", "50% 70%", "Bachrach44", "Public domain", "https://commons.wikimedia.org/wiki/File:Wedding_cake_(undecorated).JPG"),
];

const THARAKA_SANDALI_GALLERY: GalleryImage[] = [
  photo("/gallery/minimal/white-stems.jpg", "Thin white-flowered stems in a glass vase against a pale wall", "White flowers", "50% 20%", "Imani Clovis", "CC0", "https://commons.wikimedia.org/wiki/File:Minimal_flower_vase_(Unsplash).jpg"),
  photo("/gallery/minimal/table-for-two.jpg", "A small table for two set with plates and glasses, with a bottle on ice", "A simple table", "50% 50%", "Jeremy van Bedijk", "CC BY 2.0", "https://commons.wikimedia.org/wiki/File:Dining_table_for_two.jpg"),
  photo("/gallery/modern/wedding-rings.jpg", "Two wedding bands, one set with small stones, resting on a pale surface", "Wedding rings", "50% 62%", "JG16?", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Wedding_rings_-_14-02-11.jpg"),
  photo("/gallery/royal/white-tiered-cake.jpg", "A tall white tiered wedding cake on a table among palms", "A plain white cake", "50% 70%", "Bachrach44", "Public domain", "https://commons.wikimedia.org/wiki/File:Wedding_cake_(undecorated).JPG"),
  photo("/gallery/minimal/still-water.jpg", "A lake with calm blue water and reeds under a clear sky", "Still water", "50% 55%", "MatthewLammers", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Lake_Deaton_Calm_Surface.png"),
  photo("/gallery/minimal/lace-detail.jpg", "Cream embroidered fabric from a vintage wedding dress", "Fabric detail", "50% 50%", "Unknown author (see the file page)", "CC BY 4.0", "https://commons.wikimedia.org/wiki/File:Dress,_wedding_(AM_1967.63-28).jpg"),
];

const PASAN_HIRUNI_GALLERY: GalleryImage[] = [
  photo("/gallery/rustic/garden-chairs.jpg", "White chairs set out in rows on a lawn for an outdoor ceremony", "A garden ceremony", "50% 60%", "Shixart1985", "CC BY 2.0", "https://commons.wikimedia.org/wiki/File:Chairs_are_neatly_arranged_in_a_garden_for_an_outdoor_wedding_ceremony.jpg"),
  photo("/gallery/garden/hill-country.jpg", "Rolling green hills under a blue sky", "Green hills", "50% 50%", "Supun1991", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Beauty_of_Hill_country.jpg"),
  photo("/gallery/garden/garden-arch.jpg", "A metal arch covered in climbing plants over a garden path", "A garden arch", "50% 60%", "Malki Madushika", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Flower_arch_at_peradeniya_botanical_garden.jpg"),
  photo("/gallery/garden/lawn-tables.jpg", "Round tables with pink cloths and white chairs on a lawn beside palm trees", "A garden reception", "50% 55%", "Rennett Stowe from USA", "CC BY 2.0", "https://commons.wikimedia.org/wiki/File:Garden_Party_(2705595014).jpg"),
  photo("/gallery/garden/alocasia-leaves.jpg", "Large green leaves with pale veins", "Tropical leaves", "50% 50%", "Frank Schulenburg", "CC BY-SA 3.0", "https://commons.wikimedia.org/wiki/File:Alocasia_cuprea_(portrait_orientation).jpg"),
  shared("kandyan-drummer"),
];

const CHAMARI_DILANTHA_GALLERY: GalleryImage[] = [
  photo("/gallery/sagepink/blush-bouquet.jpg", "A bouquet of white, blush and lilac roses with eucalyptus, held against a pink lace dress", "Blush blooms", "50% 65%", "Simple Maui Wedding", "CC BY 2.5", "https://commons.wikimedia.org/wiki/File:Beach_Wedding_Bouquet.jpg"),
  // Waiting for a licensed photo of the subject the brief names; keeps the sample rotation photo.
  pickGallery(10)[1],
  // Waiting for a licensed photo of the subject the brief names; keeps the sample rotation photo.
  pickGallery(10)[2],
  photo("/gallery/garden/garden-arch.jpg", "A metal arch covered in climbing plants over a garden path", "A floral arch", "50% 60%", "Malki Madushika", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Flower_arch_at_peradeniya_botanical_garden.jpg"),
  // Waiting for a licensed photo of the subject the brief names; keeps the sample rotation photo.
  pickGallery(10)[4],
  photo("/gallery/sagepink/fairy-lights.jpg", "Warm string lights hanging in rows across a dark brick wall", "Fairy lights", "50% 40%", "Dietmar Rabich", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:D%C3%BClmen,_Marktplatz,_Lichterkette_an_einem_Haus_--_2020_--_4029.jpg"),
];

const RAVINDU_AMAYA_GALLERY: GalleryImage[] = [
  photo("/gallery/celestial/colombo-night.jpg", "Colombo's skyline lit up at night", "Colombo at night", "50% 40%", "Gihanud2001", "CC0", "https://commons.wikimedia.org/wiki/File:Colombo_city_skyline_at_night.png"),
  photo("/gallery/celestial/starry-sky.jpg", "Stars across a night sky behind bare tree branches", "A starry sky", "50% 50%", "Michael J. Bennett", "CC BY-SA 3.0", "https://commons.wikimedia.org/wiki/File:Night_Sky_Stars_Trees_02.jpg"),
  // Waiting for a licensed photo of the subject the brief names; keeps the sample rotation photo.
  pickGallery(11)[2],
  // Waiting for a licensed photo of the subject the brief names; keeps the sample rotation photo.
  pickGallery(11)[3],
  photo("/gallery/celestial/sparkler.jpg", "A sparkler throwing golden sparks in the dark", "Sparklers", "50% 45%", "Gabriel Pollard", "CC BY-SA 2.5", "https://commons.wikimedia.org/wiki/File:Sparkler.JPG"),
  photo("/gallery/celestial/string-lights-dining.jpg", "An outdoor dining area at night under strings of lights", "Lights after dark", "50% 55%", "PattayaPatrol", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:DSC_7300_Outdoor_night_market_dining_area_lit_by_string_lights_and_neon_signs_with_diners_at_tables_festive_decorations_and_a_lively_evening_atmosphere.jpg"),
];

const KAVINDI_SHEHAN_GALLERY: GalleryImage[] = [
  photo("/gallery/ivory/white-rose.jpg", "A single white rose with green leaves", "An ivory rose", "50% 50%", "Petro Stelte", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:White-Rose-Sitia-Crete-Greece-3.jpg"),
  photo("/gallery/ivory/goyambokka-beach.jpg", "Goyambokka Beach near Tangalle, with waves and a rocky shore", "The Tangalle coast", "50% 60%", "Satdeep Gill", "CC BY 4.0", "https://commons.wikimedia.org/wiki/File:Goyambokka_Beach,_Tangalle,_Sri_Lanka.jpg"),
  photo("/gallery/ivory/resort-pool.jpg", "A still resort pool reflecting palm trees at sunset", "A resort pool", "50% 50%", "Recal Media", "CC0", "https://commons.wikimedia.org/wiki/File:Negombo_Beach_resort_pool_(Unsplash).jpg"),
  photo("/gallery/floral/rose-petals.jpg", "Red and white rose petals scattered along a stone path", "Petals", "30% 55%", "Lankiveil", "CC BY-SA 3.0 AU", "https://commons.wikimedia.org/wiki/File:Rose_Petals.jpeg"),
  photo("/gallery/ivory/high-tea.jpg", "A tiered stand of cakes and pastries beside a teapot", "High tea", "50% 50%", "DingoBingo17", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:High_tea_afternoon_tea_03.jpg"),
  photo("/gallery/ivory/beach-bonfire.jpg", "A fire burning in a stone ring on sand at night", "A bonfire at night", "50% 55%", "Esteban16", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Bonfire_on_the_beach_(night).jpg"),
];

const MALINDA_SITHARA_GALLERY: GalleryImage[] = [
  photo("/gallery/velvet/dark-red-rose.jpg", "A single rose in deep red with velvety petals", "A deep red rose", "50% 50%", "David Sedlmayer", "CC BY 2.0", "https://commons.wikimedia.org/wiki/File:Rose_in_dark_red_(3271012677).jpg"),
  // Waiting for a licensed photo of the subject the brief names; keeps the sample rotation photo.
  pickGallery(13)[1],
  photo("/gallery/velvet/galle-face-hotel.jpg", "The white colonial front of the Galle Face Hotel in Colombo, with palm trees", "Galle Face Hotel", "50% 45%", "Shaakunthala", "CC BY-SA 3.0", "https://commons.wikimedia.org/wiki/File:Galle_Face_Hotel.jpg"),
  photo("/gallery/artdeco/champagne-flutes.jpg", "Four champagne flutes filled with sparkling wine", "Champagne", "50% 30%", "Waldo Jaquith", "CC BY-SA 2.0", "https://commons.wikimedia.org/wiki/File:Toasting_Champagne.jpg"),
  photo("/gallery/velvet/gold-necklace-dark.jpg", "An ancient gold necklace with pendants on a black background", "Gold jewellery", "50% 50%", "Jebulon", "CC0", "https://commons.wikimedia.org/wiki/File:Minoan_gold_necklace_archmus_Heraklion.jpg"),
  photo("/gallery/velvet/hall-chandelier.jpg", "A hall with a painted ceiling, chandelier and rows of red chairs", "A grand ballroom", "50% 40%", "Pezi", "CC BY-SA 3.0 AT", "https://commons.wikimedia.org/wiki/File:Parkhotel_Schoenbrunn_Ballsaal_DSC_5115w.jpg"),
];

const THILINA_DEVINDI_GALLERY: GalleryImage[] = [
  photo("/gallery/boho/pampas-grass.jpg", "Tall pampas grass with feathery plumes against a blue sky", "Pampas grass", "50% 50%", "Raita Futo from Tokyo, Japan", "CC BY 2.0", "https://commons.wikimedia.org/wiki/File:Pampas_grass_(42385558184).jpg"),
  photo("/gallery/rustic/macrame.jpg", "Close-up of golden macramé knotwork with long fringes", "Macramé", "50% 40%", "Unknown author", "CC BY 4.0", "https://commons.wikimedia.org/wiki/File:Textile_piece,_macram%C3%A9_(AM_16090-2).jpg"),
  photo("/gallery/boho/dried-flowers.jpg", "A bouquet of colourful dried flowers", "Dried flowers", "50% 50%", "Selena N. B. H. from Fayetteville, USA", "CC BY 2.0", "https://commons.wikimedia.org/wiki/File:Dried_flower_bouquets_(7566089788).jpg"),
  photo("/gallery/boho/hanging-lanterns.jpg", "Brass lanterns hanging in rows, glowing warm", "Lanterns", "50% 40%", "Petar Milošević", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Oriental_hanging_lanterns._Souk_Haddadine,_Marrakech_Medina,_Morocco.jpg"),
  // Waiting for a licensed photo of the subject the brief names; keeps the sample rotation photo.
  pickGallery(14)[4],
  photo("/gallery/boho/sigiriya-evening.jpg", "Sigiriya rock rising from hazy forest in warm evening light", "Evening at Sigiriya", "50% 65%", "RibbitTT2904", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Evening_SIgiriya.jpg"),
];

const CHAMARA_NIMESHA_GALLERY: GalleryImage[] = [
  photo("/gallery/floral/peach-rose-bouquet.jpg", "A bouquet of peach roses with white and green accents on a table", "A bridal bouquet", "50% 55%", "Christoph Braun", "CC0", "https://commons.wikimedia.org/wiki/File:Brautstrau%C3%9F_IMG_7868_edit.jpg"),
  shared("poruwa-ceremony"),
  photo("/gallery/modern/cinnamon-grand-reception.jpg", "The reception lobby of Cinnamon Grand, Colombo, with red armchairs and a marble floor", "Cinnamon Grand, Colombo", "50% 60%", "AndyDearden", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Cinnamon_Grand,_Colombo,_Reception.jpg"),
  photo("/gallery/floral/floral-arch.jpg", "An archway covered in colourful flowers at the entrance to a decorated space", "A floral arch", "50% 50%", "FB Celebrations", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Floral_decor.jpg"),
  photo("/gallery/classic/lit-oil-lamp.jpg", "A small oil lamp with a steady flame in a brass dish", "The oil lamp", "40% 45%", "BRPever", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:A_lit_Diyo.jpg"),
  photo("/gallery/floral/white-floral-centrepiece.jpg", "A table set with a white floral centrepiece, plates and glasses", "Table flowers", "50% 55%", "Bhullargraphic", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Legant_table_setting_with_white_floral_centerpiece.jpg"),
];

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
    date: "Saturday, November 6, 2027",
    venue: "Galadari Hotel, Colombo",
    templateId: 1,
    gallery: SUPUN_THILINI_GALLERY,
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
    date: "Saturday, November 13, 2027",
    venue: "Cinnamon Grand, Colombo",
    templateId: 2,
    gallery: KASUN_DILRUKSHI_GALLERY,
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
    date: "Sunday, November 7, 2027",
    venue: "Galadari Hotel, Colombo",
    templateId: 3,
    gallery: DAMSARANI_SUPUN_GALLERY,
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
    date: "Saturday, November 20, 2027",
    venue: "Earl's Regency, Kandy",
    templateId: 4,
    gallery: NUWAN_SACHINI_GALLERY,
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
    date: "Sunday, November 14, 2027",
    venue: "Heritance Kandalama, Dambulla",
    templateId: 5,
    gallery: ISHARA_CHAMARA_GALLERY,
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
    gallery: OCEAN_GALLERY,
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
    date: "Friday, November 5, 2027",
    venue: "Mount Lavinia Hotel, Colombo",
    templateId: 7,
    gallery: ROSHAN_HANSIKA_GALLERY,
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
    date: "Saturday, November 6, 2027",
    venue: "Shangri-La, Colombo",
    templateId: 8,
    gallery: ASELA_MANASHA_GALLERY,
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
    date: "Sunday, November 21, 2027",
    venue: "Waters Edge, Battaramulla",
    templateId: 9,
    gallery: THARAKA_SANDALI_GALLERY,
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
    date: "Saturday, November 13, 2027",
    venue: "Amaya Hills, Kandy",
    templateId: 10,
    gallery: PASAN_HIRUNI_GALLERY,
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
    gallery: CHAMARI_DILANTHA_GALLERY,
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
    date: "Friday, November 12, 2027",
    venue: "Hilton Colombo Residencies",
    templateId: 12,
    gallery: RAVINDU_AMAYA_GALLERY,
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
    date: "Saturday, November 20, 2027",
    venue: "Anantara Peace Haven, Tangalle",
    templateId: 13,
    gallery: KAVINDI_SHEHAN_GALLERY,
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
    gallery: MALINDA_SITHARA_GALLERY,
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
    date: "Sunday, November 7, 2027",
    venue: "Cinnamon Lodge, Habarana",
    templateId: 15,
    gallery: THILINA_DEVINDI_GALLERY,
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
    date: "Saturday, November 6, 2027",
    venue: "Cinnamon Grand, Colombo",
    templateId: 3,
    gallery: CHAMARA_NIMESHA_GALLERY,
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
