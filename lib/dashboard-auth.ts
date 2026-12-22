/** Server-side PIN check for the couple dashboard. Reply data is only sent to a browser holding a signed cookie. */
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

const SESSION_SECONDS = 12 * 60 * 60;
const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;

/** Production needs DASHBOARD_SECRET. Without it the dashboard stays locked instead of using a guessable key. */
function secret(): string | null {
  if (process.env.DASHBOARD_SECRET) return process.env.DASHBOARD_SECRET;
  return process.env.NODE_ENV === "production" ? null : "development-only-secret";
}

export const dashboardConfigured = () => secret() !== null;

export const cookieName = (slug: string) => `dash_${slug.replace(/[^a-zA-Z0-9]/g, "_")}`;
export const SESSION_MAX_AGE = SESSION_SECONDS;

/** Changing a couple's PIN signs everyone out, because the fingerprint is part of the signature. */
const fingerprint = (pin: string) => createHash("sha256").update(pin).digest("hex").slice(0, 16);

const sign = (slug: string, expires: number, pin: string, key: string) =>
  createHmac("sha256", key).update(`${slug}.${expires}.${fingerprint(pin)}`).digest("hex");

export function createSession(slug: string, pin: string, now = Date.now()): string | null {
  const key = secret();
  if (!key) return null;
  const expires = Math.floor(now / 1000) + SESSION_SECONDS;
  return `${expires}.${sign(slug, expires, pin, key)}`;
}

export function verifySession(
  slug: string,
  pin: string,
  value: string | undefined,
  now = Date.now(),
): boolean {
  const key = secret();
  if (!key || !value) return false;
  const [expiresText, signature] = value.split(".");
  const expires = Number(expiresText);
  if (!signature || !Number.isInteger(expires) || expires * 1000 < now) return false;
  return safeEqual(signature, sign(slug, expires, pin, key));
}

export function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

// Failed attempts per visitor and per couple. Memory is per server instance, so on a serverless host
// this slows guessing down but is not a hard limit; the PIN is short, so keep it secret.
const failures = new Map<string, number[]>();

function recent(key: string, now: number) {
  const list = (failures.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  failures.set(key, list);
  return list;
}

export function retryAfterSeconds(slug: string, visitor: string, now = Date.now()): number {
  for (const [key, max] of [[`${slug}|${visitor}`, MAX_FAILURES], [slug, MAX_FAILURES * 6]] as const) {
    const list = recent(key, now);
    if (list.length >= max) return Math.ceil((list[0] + WINDOW_MS - now) / 1000);
  }
  return 0;
}

export function recordFailure(slug: string, visitor: string, now = Date.now()) {
  for (const key of [`${slug}|${visitor}`, slug]) recent(key, now).push(now);
}

export function clearFailures(slug: string, visitor: string) {
  failures.delete(`${slug}|${visitor}`);
}

export const visitorId = (request: Request) =>
  request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
