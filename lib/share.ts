/** Opens WhatsApp with the guest's own invitation link. */
export function shareOnWhatsApp(coupleLabel: string, inviteeName: string) {
  const greeting = inviteeName ? `${inviteeName}, you're` : "You're";
  const message = `${greeting} invited to ${coupleLabel}'s wedding! 🎊\n\nOpen your invitation:\n${window.location.href}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
}

export const guestLink = (origin: string, slug: string, name: string) =>
  `${origin}/${slug}?invite=${encodeURIComponent(name.trim()).replace(/%20/g, "+")}`;

export const whatsappGuestMessage = (name: string, coupleLabel: string, url: string) =>
  `Hi ${name}! 🎉\n\nYou're invited to ${coupleLabel}'s wedding!\n\n${url}`;
