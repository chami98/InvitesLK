/**
 * Everything the business still needs to supply lives here. Anything left empty is shown on the
 * landing page as a clearly marked placeholder rather than invented.
 */
export const BUSINESS = {
  /** International format, digits only, e.g. 94771234567. */
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
  facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL ?? "",
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "",
};

/** Draft tier names and contents. Confirm them and fill in real prices (null shows a placeholder). */
export const PRICING: { name: string; priceLkr: number | null; features: string[] }[] = [
  { name: "Essential", priceLkr: null, features: ["One design of your choice", "Personal link for each guest", "Venue map and agenda"] },
  { name: "Classic", priceLkr: null, features: ["Everything in Essential", "Online RSVP with guest limits", "Your own photo gallery"] },
  { name: "Signature", priceLkr: null, features: ["Everything in Classic", "Seating planner", "Sinhala or Tamil wording"] },
];

/** Real quotes only, published with the couple's permission. Empty shows marked placeholders. */
export const TESTIMONIALS: { quote: string; name: string }[] = [];

/** Opens a chat with the business, or jumps to the contact section until a number is set. */
export const enquiryLink = (message: string) =>
  BUSINESS.whatsapp
    ? `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(message)}`
    : "#contact";
