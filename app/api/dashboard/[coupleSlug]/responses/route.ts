import { cookieName, verifySession } from "@/lib/dashboard-auth";
import { fetchCouple } from "@/lib/couples";
import type { DashboardRow } from "@/lib/dashboard";
import { supabase } from "@/lib/supabase";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

type Ctx = { params: Promise<{ coupleSlug: string }> };
const noStore = { "Cache-Control": "no-store" };

export async function GET(_request: Request, { params }: Ctx) {
  const { coupleSlug } = await params;
  const couple = await fetchCouple(coupleSlug);
  const session = (await cookies()).get(cookieName(coupleSlug))?.value;
  if (!couple || !verifySession(coupleSlug, couple.rsvpPin, session)) {
    return NextResponse.json({ error: "locked" }, { status: 401, headers: noStore });
  }

  const { data, error } = await supabase
    .from("rsvp_responses")
    .select("id, guest_name, attendance, party_size, meal_preference, message, submitted_at")
    .eq("couple_slug", coupleSlug)
    .order("submitted_at", { ascending: false });

  if (error) {
    console.error("Dashboard load error:", error.message);
    return NextResponse.json({ error: "load_failed" }, { status: 502, headers: noStore });
  }
  return NextResponse.json({ rows: (data ?? []) as DashboardRow[] }, { headers: noStore });
}
