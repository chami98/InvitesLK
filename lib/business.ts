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
export const TESTIMONIALS: { quote: string; name: string }[] = [
  {
    quote:
      "We recently used InvitesLK for our customized digital wedding invitations, and the experience was absolutely brilliant! The team understood our vision and created a beautiful, personalized invitation that perfectly matched our wedding theme.",
    name: "Amanda & Pasan",
  },
  {
    quote:
      "We recently used InvitesLK for our wedding invitations and absolutely loved the experience. The design was beautiful, elegant, and professional. It was very convenient to share with our guests, and we were really happy with the final result.",
    name: "Hirushi & Gayan",
  },
  {
    quote:
      "We are so happy we chose InvitesLK for our wedding invitations. They made our special day feel even more special with their beautiful digital invitation designs. Everything was simple, convenient, and beautifully presented.",
    name: "Nadeeshani & Naveen",
  },
];

/** Opens a chat with the business, or jumps to the contact section until a number is set. */
export const enquiryLink = (message: string) =>
  BUSINESS.whatsapp
    ? `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(message)}`
    : "#contact";
