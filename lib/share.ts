/** Opens WhatsApp with the guest's own invitation link. */
export function shareOnWhatsApp(coupleLabel: string, inviteeName: string) {
  const greeting = inviteeName && inviteeName !== "Guest" ? `${inviteeName}, you're` : "You're";
  const message = `${greeting} invited to ${coupleLabel}'s wedding! 🎊\n\nOpen your invitation:\n${window.location.href}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
}
