/** Server-side admin PIN. Reuses the dashboard's signed-cookie and rate-limit helpers. */
import { safeEqual, verifySession } from "@/lib/dashboard-auth";
import { cookies } from "next/headers";

export const ADMIN_SCOPE = "__admin__";
export const ADMIN_COOKIE = "admin_session";

/** ADMIN_PIN is private. The old NEXT_PUBLIC_ name is still read until it is removed from Vercel. */
export const adminPin = (): string | null => process.env.ADMIN_PIN || process.env.NEXT_PUBLIC_ADMIN_PIN || null;

export const pinMatches = (given: string, pin: string) => safeEqual(given, pin);

/** True when the request carries a valid admin session cookie. */
export async function isAdmin(): Promise<boolean> {
  const pin = adminPin();
  const value = (await cookies()).get(ADMIN_COOKIE)?.value;
  return Boolean(pin) && verifySession(ADMIN_SCOPE, pin!, value);
}
