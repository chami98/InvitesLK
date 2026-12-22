/**
 * All pricing content. Change prices, badges, limits, add-ons and the launch offer here;
 * the pricing section builds itself from these values. Prices are in LKR.
 */
import { BUSINESS } from "@/lib/business";

export type FeatureKey =
  | "invitations"
  | "guestLinks"
  | "essentials"
  | "rsvp"
  | "partySizeLimits"
  | "photoGallery"
  | "seatingPlanner"
  | "revisionRounds"
  | "delivery"
  | "online";

export type Plan = {
  id: "essential" | "classic" | "signature";
  name: string;
  tagline: string;
  price: number;
  /** Shows a pill on the card and in the comparison table. Leave out for no badge. */
  badge?: string;
  /** Gold border, filled button and highlighted table column. */
  highlighted?: boolean;
  /** Lines shown on the card, in this order (5 to 7 reads best). */
  cardFeatures: FeatureKey[];
  invitations: number;
  invitationsNote?: string;
  guestLinks: number | "unlimited";
  /** Venue map, agenda and countdown. */
  essentials: boolean;
  rsvp: boolean;
  partySizeLimits: boolean;
  /** Most photos allowed, or false for no gallery. */
  photoGallery: number | false;
  seatingPlanner: boolean;
  revisionRounds: number;
  deliveryHours: number;
  onlineMonths: number;
};

export const PLANS: Plan[] = [
  {
    id: "essential",
    name: "Essential",
    tagline: "Everything you need to invite",
    price: 3500,
    cardFeatures: ["invitations", "guestLinks", "essentials", "rsvp", "revisionRounds", "delivery", "online"],
    invitations: 1,
    guestLinks: 100,
    essentials: true,
    rsvp: true,
    partySizeLimits: false,
    photoGallery: false,
    seatingPlanner: false,
    revisionRounds: 1,
    deliveryHours: 72,
    onlineMonths: 1,
  },
  {
    id: "classic",
    name: "Classic",
    tagline: "Our most complete single invitation",
    price: 5500,
    badge: "Popular choice",
    highlighted: true,
    cardFeatures: ["guestLinks", "essentials", "rsvp", "photoGallery", "revisionRounds", "delivery", "online"],
    invitations: 1,
    guestLinks: "unlimited",
    essentials: true,
    rsvp: true,
    partySizeLimits: true,
    photoGallery: 15,
    seatingPlanner: false,
    revisionRounds: 2,
    deliveryHours: 48,
    onlineMonths: 6,
  },
  {
    id: "signature",
    name: "Signature",
    tagline: "For your wedding and homecoming",
    price: 9500,
    cardFeatures: ["invitations", "guestLinks", "rsvp", "photoGallery", "seatingPlanner", "delivery", "online"],
    invitations: 2,
    invitationsNote: "wedding + homecoming",
    guestLinks: "unlimited",
    essentials: true,
    rsvp: true,
    partySizeLimits: true,
    photoGallery: 40,
    seatingPlanner: true,
    revisionRounds: 3,
    deliveryHours: 24,
    onlineMonths: 12,
  },
];

export const ADD_ONS: { name: string; price: number; from?: boolean }[] = [
  { name: "Second event invitation", price: 2500 },
  { name: "24-hour rush", price: 1500 },
  { name: "Extra revision round", price: 750 },
  { name: "Extra 12 months online", price: 1500 },
  { name: "Fully custom design", price: 20000, from: true },
];

export const LAUNCH_OFFER: { enabled: boolean; planId: Plan["id"]; price: number; couples: number } = {
  enabled: false,
  planId: "classic",
  price: 3900,
  couples: 10,
};

/**
 * Digits only, international format. Set NEXT_PUBLIC_WHATSAPP_NUMBER (also used by the rest of
 * the page) or replace the placeholder. While it contains X, buttons go to the contact section.
 */
export const WHATSAPP_NUMBER = BUSINESS.whatsapp || "94XXXXXXXXX";
