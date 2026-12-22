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

/** Real quotes only, published with the couple's permission. Empty shows marked placeholders. */
export const TESTIMONIALS: { quote: string; name: string }[] = [];

/** Opens a chat with the business, or jumps to the contact section until a number is set. */
export const enquiryLink = (message: string) =>
  BUSINESS.whatsapp
    ? `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(message)}`
    : "#contact";
