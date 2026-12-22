/** Server-side admin PIN. Reuses the dashboard's signed-cookie and rate-limit helpers. */
import { safeEqual } from "@/lib/dashboard-auth";

export const ADMIN_SCOPE = "__admin__";
export const ADMIN_COOKIE = "admin_session";

/** ADMIN_PIN is private. The old NEXT_PUBLIC_ name is still read until it is removed from Vercel. */
export const adminPin = (): string | null => process.env.ADMIN_PIN || process.env.NEXT_PUBLIC_ADMIN_PIN || null;

export const pinMatches = (given: string, pin: string) => safeEqual(given, pin);
