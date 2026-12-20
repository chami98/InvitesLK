/** Guest-facing copy. Names and venues come from the wedding data and are never translated. */
export const LOCALES = ["en", "si", "ta"] as const;
export type Locale = (typeof LOCALES)[number];

const en = {
  and: "and",
  dear: "Dear",
  guest: "Guest",
  dearGuest: "Dear Guest",
  tapToOpen: "Tap to open",
  togetherWithFamilies: "Together with their families",
  weddingInvitation: "Wedding Invitation",
  cordiallyInvited: "You are cordially invited,",
  rsvp: "RSVP",
  countingDown: "Counting down",
  untilTheBigDay: "Until the big day",
  itsToday: "It’s today",
  todaysTheDay: "Today’s the day",
  withGratitude: "With gratitude",
  thankYou: "Thank you for celebrating with us",
  days: "Days",
  hours: "Hours",
  minutes: "Minutes",
};

export type Dictionary = typeof en;

// Sinhala and Tamil drafts: have a native speaker check them before selling in either language.
const si: Dictionary = {
  and: "සහ",
  dear: "ආදරණීය",
  guest: "අමුත්තා",
  dearGuest: "ආදරණීය අමුත්තා",
  tapToOpen: "විවෘත කිරීමට තට්ටු කරන්න",
  togetherWithFamilies: "දෙපාර්ශවයේ පවුල් සමඟ",
  weddingInvitation: "මංගල ආරාධනා",
  cordiallyInvited: "ඔබට ගෞරවයෙන් ආරාධනා කරමු,",
  rsvp: "පිළිතුරු දෙන්න",
  countingDown: "දින ගණන් කරමින්",
  untilTheBigDay: "මංගල දිනය දක්වා",
  itsToday: "අද දිනයයි",
  todaysTheDay: "අද මංගල දිනයයි",
  withGratitude: "කෘතවේදීව",
  thankYou: "අප සමඟ සැමරීමට පැමිණි ඔබට ස්තුතියි",
  days: "දින",
  hours: "පැය",
  minutes: "මිනිත්තු",
};

const ta: Dictionary = {
  and: "மற்றும்",
  dear: "அன்புள்ள",
  guest: "விருந்தினர்",
  dearGuest: "அன்புள்ள விருந்தினர்",
  tapToOpen: "திறக்கத் தட்டவும்",
  togetherWithFamilies: "இரு குடும்பத்தினருடன்",
  weddingInvitation: "திருமண அழைப்பிதழ்",
  cordiallyInvited: "உங்களை அன்புடன் அழைக்கிறோம்,",
  rsvp: "பதிலளிக்கவும்",
  countingDown: "நாட்கள் எண்ணப்படுகின்றன",
  untilTheBigDay: "திருமண நாள் வரை",
  itsToday: "இன்றே",
  todaysTheDay: "இன்று திருமண நாள்",
  withGratitude: "நன்றியுடன்",
  thankYou: "எங்களுடன் கொண்டாடியதற்கு நன்றி",
  days: "நாட்கள்",
  hours: "மணி",
  minutes: "நிமிடங்கள்",
};

const DICTIONARIES: Record<Locale, Dictionary> = { en, si, ta };

export const toLocale = (value: unknown): Locale =>
  LOCALES.includes(value as Locale) ? (value as Locale) : "en";

export const getDictionary = (locale: Locale) => DICTIONARIES[locale];

/** First whole character: keeps Sinhala and Tamil vowel signs attached to their consonant. */
export function initial(name: string): string {
  const first = new Intl.Segmenter().segment(name.trim())[Symbol.iterator]().next().value;
  return first ? first.segment.toUpperCase() : "";
}
