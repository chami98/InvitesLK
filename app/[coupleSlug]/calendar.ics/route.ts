import { buildIcs } from "@/lib/calendar";
import { fetchCouple } from "@/lib/couples";

export async function GET(_request: Request, { params }: { params: Promise<{ coupleSlug: string }> }) {
  const { coupleSlug } = await params;
  const couple = await fetchCouple(coupleSlug);
  const ics = couple && buildIcs(couple);
  if (!ics) return new Response("Not found", { status: 404 });
  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="wedding.ics"',
      "X-Robots-Tag": "noindex",
    },
  });
}
