/** Seating belongs to one couple. Only a browser holding that couple's dashboard session may read or change it. */
import { fetchCouple } from "@/lib/couples";
import { cookieName, verifySession } from "@/lib/dashboard-auth";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

/** Returns an error response, or null when the visitor may manage this couple's seating. */
export async function denySeating(slug: string): Promise<NextResponse | null> {
  const couple = await fetchCouple(slug);
  if (!couple) return NextResponse.json({ error: "Invalid invitation" }, { status: 404 });
  const session = (await cookies()).get(cookieName(slug))?.value;
  if (!verifySession(slug, couple.rsvpPin, session)) {
    return NextResponse.json({ error: "Dashboard sign-in required" }, { status: 401 });
  }
  return null;
}
