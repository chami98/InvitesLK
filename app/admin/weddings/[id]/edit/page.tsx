"use client";

import { CreateWeddingForm, type WeddingFormValues } from "@/components/CreateWeddingForm";
import { ButtonLink, errorClass } from "@/components/ui";
import { parseEventDay } from "@/lib/event";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

type Row = Record<string, string | number | null | undefined>;

const isoDay = (value: unknown) => {
  const day = typeof value === "string" ? parseEventDay(value) : null;
  return day === null ? "" : new Date(day * 86_400_000).toISOString().slice(0, 10);
};

function toValues(c: Row): WeddingFormValues {
  return {
    partnerA: String(c.partner_a ?? ""),
    partnerB: String(c.partner_b ?? ""),
    date: isoDay(c.date),
    venue: String(c.venue ?? ""),
    venueMapUrl: String(c.venue_map_url ?? ""),
    templateId: String(c.template_id ?? "1"),
    rsvpPin: String(c.rsvp_pin ?? ""),
    hosts: String(c.hosts ?? ""),
    partnerARole: String(c.partner_a_role ?? ""),
    rsvpDeadline: isoDay(c.rsvp_deadline),
    maxGuests: c.max_guests ? String(c.max_guests) : "",
  };
}

export default function EditWeddingPage() {
  const { id } = useParams<{ id: string }>();
  const [row, setRow] = useState<Row | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/couples")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("Could not load weddings"))))
      .then(({ couples }: { couples: Row[] }) => {
        const found = couples.find((c) => c.id === id);
        if (found) setRow(found);
        else setError("Wedding not found");
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load the wedding"));
  }, [id]);

  return (
    <div className="space-y-8">
      <ButtonLink href="/admin/weddings" variant="secondary" className="w-fit">
        ← Back to weddings
      </ButtonLink>
      {error ? (
        <div role="alert" className={errorClass}>
          {error}
        </div>
      ) : row ? (
        <CreateWeddingForm edit={{ id: String(row.id), slug: String(row.slug), values: toValues(row) }} />
      ) : (
        <p role="status" className="text-muted">
          Loading...
        </p>
      )}
    </div>
  );
}
