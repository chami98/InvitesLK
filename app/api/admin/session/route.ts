import { ADMIN_COOKIE, ADMIN_SCOPE, adminPin, pinMatches } from "@/lib/admin-auth";
import {
  SESSION_MAX_AGE,
  clearFailures,
  createSession,
  dashboardConfigured,
  recordFailure,
  retryAfterSeconds,
  verifySession,
  visitorId,
} from "@/lib/dashboard-auth";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** Is this browser signed in as admin? */
export async function GET() {
  const pin = adminPin();
  const value = (await cookies()).get(ADMIN_COOKIE)?.value;
  return NextResponse.json({ ok: Boolean(pin) && verifySession(ADMIN_SCOPE, pin!, value) });
}

export async function POST(request: Request) {
  const pin = adminPin();
  if (!pin || !dashboardConfigured()) {
    return NextResponse.json({ error: "Admin sign-in is not set up." }, { status: 503 });
  }
  const visitor = visitorId(request);
  const wait = retryAfterSeconds(ADMIN_SCOPE, visitor);
  if (wait > 0) {
    return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429, headers: { "Retry-After": String(wait) } });
  }
  const body = (await request.json().catch(() => null)) as { pin?: unknown } | null;
  const given = typeof body?.pin === "string" ? body.pin : "";
  if (!given || !pinMatches(given, pin)) {
    recordFailure(ADMIN_SCOPE, visitor);
    return NextResponse.json({ error: "Invalid admin PIN" }, { status: 401 });
  }
  clearFailures(ADMIN_SCOPE, visitor);
  const session = createSession(ADMIN_SCOPE, pin)!;
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, session, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  return res;
}
