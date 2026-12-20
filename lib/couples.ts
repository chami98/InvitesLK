/** One place to load a couple, whether it is a built-in demo or a database record. */
import {
  buildDefaultAgenda,
  getCoupleBySlug,
  hashSlug,
  pickGallery,
  type CoupleInvite,
} from "@/lib/data";
import { supabase } from "@/lib/supabase";

export async function fetchCouple(slug: string): Promise<CoupleInvite | undefined> {
  const demo = getCoupleBySlug(slug);
  if (demo) return demo;

  try {
    const { data } = await supabase.from("couples").select("*").eq("slug", slug).single();
    if (!data) return undefined;
    return {
      slug: data.slug,
      partnerA: data.partner_a,
      partnerB: data.partner_b,
      date: data.date,
      venue: data.venue,
      venueMapUrl: data.venue_map_url ?? undefined,
      templateId: data.template_id,
      // Optional columns: absent on databases that predate them.
      partnerARole: data.partner_a_role ?? undefined,
      partnerBRole: data.partner_b_role ?? undefined,
      hosts: data.hosts ?? undefined,
      locale: data.locale ?? undefined,
      rsvpDeadline: data.rsvp_deadline ?? undefined,
      maxGuests: data.max_guests ?? undefined,
      gallery: pickGallery(hashSlug(data.slug)),
      agenda: buildDefaultAgenda(data.venue),
      rsvpPin: data.rsvp_pin,
    };
  } catch (err) {
    console.error(`Error fetching couple ${slug}:`, err);
    return undefined;
  }
}
