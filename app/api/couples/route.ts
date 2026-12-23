import { isAdmin } from "@/lib/admin-auth";
import { withoutPin } from "@/lib/couples-public";
import { parseEventDay } from "@/lib/event";
import { supabase } from "@/lib/supabase";
import { MOCK_COUPLES, WEDDING_TEMPLATES } from "@/lib/data";
import { NextResponse } from "next/server";

function generateSlug(partnerA: string, partnerB: string): string {
  const slugA = partnerA.toLowerCase().replace(/\s+/g, "-");
  const slugB = partnerB.toLowerCase().replace(/\s+/g, "-");
  return `${slugA}-${slugB}`;
}

export async function GET(request: Request) {
  const admin = await isAdmin();
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug");

  try {
    // If slug is provided, fetch specific couple
    if (slug) {
      const { data, error } = await supabase
        .from("couples")
        .select("*")
        .eq("slug", slug)
        .single();

      if (error && error.code !== "PGRST116") {
        // PGRST116 = not found
        console.error("Couple fetch error:", error.message);
        return NextResponse.json(
          { error: "Could not fetch couple" },
          { status: 500 }
        );
      }

      if (data) {
        return NextResponse.json({ couple: withoutPin(data, admin) });
      }

      // Check mock data as fallback
      const mockCouple = MOCK_COUPLES.find((c) => c.slug === slug);
      if (mockCouple) {
        return NextResponse.json({ couple: withoutPin(mockCouple, admin), isMockData: true });
      }

      return NextResponse.json({ error: "Couple not found" }, { status: 404 });
    }

    // Fetch all couples (database + mock)
    const { data: dbCouples, error } = await supabase
      .from("couples")
      .select("*")
      .order("created_at", { ascending: false });

    if (error && error.code !== "PGRST116") {
      console.error("Couples fetch error:", error.message);
      return NextResponse.json(
        { error: "Could not fetch couples" },
        { status: 500 }
      );
    }

    const allCouples = [...(dbCouples || []), ...MOCK_COUPLES].map((c) => withoutPin(c, admin));
    return NextResponse.json({ couples: allCouples });
  } catch (err) {
    console.error("Unexpected error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

type Body = Record<string, string | number | null | undefined>;

type Parsed = {
  partnerA: string; partnerB: string; date: string; venue: string; mapUrl?: string; templateNum: number;
  pin: string; hosts?: string; partnerARole?: string; partnerBRole?: string; deadline?: string; guests?: number;
};

/** Checks the fields shared by create and edit. Returns an error message or the cleaned values. */
function parseCouple(body: Record<string, unknown>): { error: string } | { value: Parsed } {
  const { partnerA, partnerB, date, venue, venueMapUrl, templateId, rsvpPin } = body as Body;
  const { hosts, partnerARole, partnerBRole, rsvpDeadline, maxGuests } = body as Body;

  if (!partnerA || typeof partnerA !== "string" || partnerA.trim().length < 1) return { error: "Partner A name is required" };
  if (!partnerB || typeof partnerB !== "string" || partnerB.trim().length < 1) return { error: "Partner B name is required" };
  if (!date || typeof date !== "string" || date.trim().length < 1) return { error: "Date is required" };
  if (!venue || typeof venue !== "string" || venue.trim().length < 1) return { error: "Venue is required" };

  let mapUrl: string | undefined;
  if (venueMapUrl !== undefined && venueMapUrl !== null && venueMapUrl !== "") {
    if (typeof venueMapUrl !== "string" || !/^https:\/\/\S+$/.test(venueMapUrl.trim())) {
      return { error: "Google Maps link must be a valid https URL" };
    }
    mapUrl = venueMapUrl.trim();
  }

  const templateNum = Number(templateId);
  if (!Number.isInteger(templateNum) || !WEDDING_TEMPLATES[templateNum]) return { error: "Invalid template ID" };
  if (!rsvpPin || typeof rsvpPin !== "string" || rsvpPin.trim().length < 4) return { error: "RSVP PIN must be at least 4 characters" };

  const isRole = (v: unknown): v is string => v === "bride" || v === "groom";
  const guests = Number(maxGuests);
  if (maxGuests && !(Number.isInteger(guests) && guests >= 1 && guests <= 20)) return { error: "Guest limit must be between 1 and 20" };
  if (rsvpDeadline && parseEventDay(String(rsvpDeadline)) === null) return { error: "RSVP deadline is not a valid date" };
  // Square brackets are how unfilled template text looks; never let it reach guests.
  if ([partnerA, partnerB, venue, hosts].some((v) => typeof v === "string" && /[[\]]/.test(v))) return { error: "Please remove square brackets" };

  return {
    value: {
      partnerA: partnerA.trim(), partnerB: partnerB.trim(), date: date.trim(), venue: venue.trim(), mapUrl, templateNum,
      pin: rsvpPin.trim(),
      hosts: typeof hosts === "string" && hosts.trim() ? hosts.trim().slice(0, 160) : undefined,
      partnerARole: isRole(partnerARole) ? partnerARole : undefined,
      partnerBRole: isRole(partnerBRole) ? partnerBRole : undefined,
      deadline: rsvpDeadline ? String(rsvpDeadline) : undefined,
      guests: maxGuests ? guests : undefined,
    },
  };
}

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Admin sign-in required" }, { status: 401 });
  }
  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = parseCouple(body);
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const { partnerA, partnerB, date, venue, mapUrl, templateNum, pin, hosts, partnerARole, partnerBRole, deadline, guests } = parsed.value;

  const slug = generateSlug(partnerA, partnerB);

  // Check if slug already exists
  const { data: existing } = await supabase
    .from("couples")
    .select("slug")
    .eq("slug", slug)
    .single();

  if (existing) {
    return NextResponse.json(
      { error: "A couple with this name combination already exists" },
      { status: 409 }
    );
  }

  // Check mock data
  if (MOCK_COUPLES.find((c) => c.slug === slug)) {
    return NextResponse.json(
      { error: "This couple name is already reserved" },
      { status: 409 }
    );
  }

  // Create new couple
  const { data, error } = await supabase
    .from("couples")
    .insert({
      slug,
      partner_a: partnerA,
      partner_b: partnerB,
      date,
      venue,
      // Only sent when provided, so databases without the column keep working.
      ...(mapUrl ? { venue_map_url: mapUrl } : {}),
      ...(hosts ? { hosts } : {}),
      ...(partnerARole ? { partner_a_role: partnerARole } : {}),
      ...(partnerBRole ? { partner_b_role: partnerBRole } : {}),
      ...(deadline ? { rsvp_deadline: deadline } : {}),
      ...(guests ? { max_guests: guests } : {}),
      template_id: templateNum,
      rsvp_pin: pin,
    })
    .select()
    .single();

  if (error) {
    console.error("Couple insert error:", error.message);
    return NextResponse.json(
      { error: "Could not create couple" },
      { status: 500 }
    );
  }

  return NextResponse.json({ couple: data }, { status: 201 });
}

export async function DELETE(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Admin sign-in required" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const coupleId = searchParams.get("coupleId");

  if (!coupleId || typeof coupleId !== "string") {
    return NextResponse.json({ error: "Missing couple ID" }, { status: 400 });
  }

  try {
    // Delete the couple
    const { error } = await supabase
      .from("couples")
      .delete()
      .eq("id", coupleId);

    if (error) {
      console.error("Couple delete error:", error.message);
      return NextResponse.json(
        { error: "Could not delete couple" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Unexpected error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

/** Edit a wedding. The link (slug) never changes, so links already shared keep working. */
export async function PATCH(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Admin sign-in required" }, { status: 401 });
  }
  const coupleId = new URL(request.url).searchParams.get("coupleId");
  if (!coupleId) return NextResponse.json({ error: "Missing couple ID" }, { status: 400 });
  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid request body" }, { status: 400 });

  const parsed = parseCouple(body);
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const v = parsed.value;

  const { data: existing } = await supabase.from("couples").select("*").eq("id", coupleId).single();
  if (!existing) return NextResponse.json({ error: "Wedding not found" }, { status: 404 });

  // Optional fields: set when given, cleared when emptied, and left alone if the database has no such column.
  const optional: Record<string, unknown> = {
    venue_map_url: v.mapUrl,
    hosts: v.hosts,
    partner_a_role: v.partnerARole,
    partner_b_role: v.partnerBRole,
    rsvp_deadline: v.deadline,
    max_guests: v.guests,
  };
  const changes: Record<string, unknown> = {};
  for (const [column, value] of Object.entries(optional)) {
    if (value !== undefined) changes[column] = value;
    else if (column in existing) changes[column] = null;
  }

  const { data, error } = await supabase
    .from("couples")
    .update({
      partner_a: v.partnerA,
      partner_b: v.partnerB,
      date: v.date,
      venue: v.venue,
      template_id: v.templateNum,
      rsvp_pin: v.pin,
      ...changes,
    })
    .eq("id", coupleId)
    .select()
    .single();

  if (error) {
    console.error("Couple update error:", error.message);
    return NextResponse.json({ error: "Could not save changes" }, { status: 500 });
  }
  return NextResponse.json({ couple: data });
}
