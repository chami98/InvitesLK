import {
  SESSION_MAX_AGE,
  clearFailures,
  cookieName,
  createSession,
  dashboardConfigured,
  recordFailure,
  retryAfterSeconds,
  safeEqual,
  visitorId,
} from "@/lib/dashboard-auth";
import { fetchCouple } from "@/lib/couples";
import { NextResponse } from "next/server";

type Ctx = { params: Promise<{ coupleSlug: string }> };
const noStore = { "Cache-Control": "no-store" };

export async function POST(request: Request, { params }: Ctx) {
  const { coupleSlug } = await params;
  const body = await request.json().catch(() => null);
  const pin = typeof body?.pin === "string" ? body.pin : "";

  if (!dashboardConfigured()) {
    return NextResponse.json({ error: "not_configured" }, { status: 503, headers: noStore });
  }

  const visitor = visitorId(request);
  const wait = retryAfterSeconds(coupleSlug, visitor);
  if (wait > 0) {
    return NextResponse.json(
      { error: "too_many_attempts", retryAfter: wait },
      { status: 429, headers: { ...noStore, "Retry-After": String(wait) } },
    );
  }

  const couple = await fetchCouple(coupleSlug);
  // The same answer for a missing couple and a wrong PIN, so slugs cannot be probed.
  if (!couple || !/^\d{1,8}$/.test(pin) || !safeEqual(pin, couple.rsvpPin)) {
    recordFailure(coupleSlug, visitor);
    return NextResponse.json({ error: "wrong_pin" }, { status: 401, headers: noStore });
  }

  const session = createSession(coupleSlug, couple.rsvpPin);
  if (!session) return NextResponse.json({ error: "not_configured" }, { status: 503, headers: noStore });
  clearFailures(coupleSlug, visitor);

  const response = NextResponse.json({ ok: true }, { headers: noStore });
  response.cookies.set(cookieName(coupleSlug), session, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return response;
}

/** Sign out. */
export async function DELETE(_request: Request, { params }: Ctx) {
  const { coupleSlug } = await params;
  const response = NextResponse.json({ ok: true }, { headers: noStore });
  response.cookies.set(cookieName(coupleSlug), "", { path: "/", maxAge: 0 });
  return response;
}
