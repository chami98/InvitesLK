import { LAUNCH_OFFER, WHATSAPP_NUMBER, type FeatureKey, type Plan } from "@/lib/pricing";

export const formatLkr = (amount: number) => `LKR ${amount.toLocaleString("en-US")}`;

export const launchPrice = (plan: Plan) =>
  LAUNCH_OFFER.enabled && LAUNCH_OFFER.planId === plan.id ? LAUNCH_OFFER.price : null;

export const currentPrice = (plan: Plan) => launchPrice(plan) ?? plan.price;

export function whatsappHref(message: string) {
  return /^\d{9,15}$/.test(WHATSAPP_NUMBER)
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
    : "#contact";
}

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const delivery = (hours: number) => (hours <= 24 ? `${hours} hours` : count(hours / 24, "day"));
const guests = (limit: Plan["guestLinks"]) => (limit === "unlimited" ? "Unlimited" : `Up to ${limit}`);
const invitations = (p: Plan) => (p.invitationsNote ? `${p.invitations} (${p.invitationsNote})` : `${p.invitations}`);
const yesNo = (value: boolean) => (value ? "Yes" : "No");

/** One row of the comparison table and, where a plan includes it, one line on its card. */
export const FEATURES: Record<FeatureKey, { label: string; cell: (p: Plan) => string; line: (p: Plan) => string | null }> = {
  invitations: {
    label: "Invitations",
    cell: invitations,
    line: (p) => count(p.invitations, "invitation") + (p.invitationsNote ? ` (${p.invitationsNote})` : ""),
  },
  guestLinks: {
    label: "Personal guest links",
    cell: (p) => guests(p.guestLinks),
    line: (p) => `${guests(p.guestLinks)} personal guest links`,
  },
  essentials: {
    label: "Venue map, agenda, countdown",
    cell: (p) => yesNo(p.essentials),
    line: (p) => (p.essentials ? "Venue map, agenda and countdown" : null),
  },
  rsvp: {
    label: "Online RSVP",
    cell: (p) => yesNo(p.rsvp),
    line: (p) => (p.rsvp ? `Online RSVP${p.partySizeLimits ? " with party-size limits" : ""}` : null),
  },
  partySizeLimits: {
    label: "Party-size limits",
    cell: (p) => yesNo(p.partySizeLimits),
    line: (p) => (p.partySizeLimits ? "Party-size limits" : null),
  },
  photoGallery: {
    label: "Photo gallery",
    cell: (p) => (p.photoGallery ? `Up to ${p.photoGallery} photos` : "No"),
    line: (p) => (p.photoGallery ? `Photo gallery, up to ${p.photoGallery} photos` : null),
  },
  seatingPlanner: {
    label: "Seating planner",
    cell: (p) => yesNo(p.seatingPlanner),
    line: (p) => (p.seatingPlanner ? "Seating planner" : null),
  },
  revisionRounds: {
    label: "Revision rounds",
    cell: (p) => `${p.revisionRounds}`,
    line: (p) => count(p.revisionRounds, "revision round"),
  },
  delivery: {
    label: "Delivery",
    cell: (p) => delivery(p.deliveryHours),
    line: (p) => `Delivered in ${delivery(p.deliveryHours)}`,
  },
  online: {
    label: "Online after the wedding",
    cell: (p) => count(p.onlineMonths, "month"),
    line: (p) => `Online for ${count(p.onlineMonths, "month")} after the wedding`,
  },
};
