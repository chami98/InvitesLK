"use client";

import { useState } from "react";
import { WEDDING_TEMPLATES } from "@/lib/data";
import { Button, ButtonLink, errorClass, labelClass, serif } from "@/components/ui";

function formatDateForDisplay(isoDate: string): string {
  if (!isoDate) return "";
  const date = new Date(isoDate + "T00:00:00");
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export type WeddingFormValues = {
  partnerA: string;
  partnerB: string;
  date: string; // ISO format: YYYY-MM-DD
  venue: string;
  venueMapUrl: string;
  templateId: string;
  rsvpPin: string;
  hosts: string;
  partnerARole: string;
  rsvpDeadline: string;
  maxGuests: string;
};

const EMPTY: WeddingFormValues = {
  partnerA: "",
  partnerB: "",
  date: "",
  venue: "",
  venueMapUrl: "",
  templateId: "1",
  rsvpPin: "",
  hosts: "",
  partnerARole: "",
  rsvpDeadline: "",
  maxGuests: "",
};

/** Creates a wedding, or edits one when `edit` is given. A wedding's link never changes. */
export function CreateWeddingForm({ edit }: { edit?: { id: string; slug: string; values: WeddingFormValues } }) {
  const [formData, setFormData] = useState<WeddingFormValues>(edit?.values ?? EMPTY);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      // Format date from ISO (YYYY-MM-DD) to display format (Monday, June 14, 2026)
      const formattedDate = formatDateForDisplay(formData.date);

      const res = await fetch(edit ? `/api/couples?coupleId=${encodeURIComponent(edit.id)}` : "/api/couples", {
        method: edit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          date: formattedDate,
          partnerBRole:
            formData.partnerARole === "bride" ? "groom" : formData.partnerARole === "groom" ? "bride" : "",
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create wedding");
      }

      const { couple } = await res.json();
      if (edit) {
        setSuccess("Changes saved.");
        setTimeout(() => {
          window.location.href = "/admin/weddings";
        }, 1000);
        return;
      }
      setSuccess(`✅ Wedding created! Slug: ${couple.slug}`);
      setFormData({
        partnerA: "",
        partnerB: "",
        date: "",
        venue: "",
        venueMapUrl: "",
        templateId: "1",
        rsvpPin: "",
        hosts: "",
        partnerARole: "",
        rsvpDeadline: "",
        maxGuests: "",
      });

      // Redirect after success
      setTimeout(() => {
        window.location.href = `/${couple.slug}`;
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-8">
      <h2 className="mb-2 text-3xl text-ink" style={serif}>{edit ? "Edit Wedding" : "Create Wedding"}</h2>
      <p className="mb-8 text-muted">
        {edit ? `Update the details for /${edit.slug}. The link stays the same.` : "Set up a new wedding invitation with your details."}
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Partner Names */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={`block ${labelClass}`}>
              Partner A Name *
            </label>
            <input
              type="text"
              name="partnerA"
              value={formData.partnerA}
              onChange={handleChange}
              placeholder="e.g., John"
              required
              className="mt-2 min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted"
            />
          </div>
          <div>
            <label className={`block ${labelClass}`}>
              Partner B Name *
            </label>
            <input
              type="text"
              name="partnerB"
              value={formData.partnerB}
              onChange={handleChange}
              placeholder="e.g., Jane"
              required
              className="mt-2 min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted"
            />
          </div>
        </div>

        {/* Date and Venue */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={`block ${labelClass}`}>
              Wedding Date *
            </label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
              className="mt-2 min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-ink"
            />
            {formData.date && (
              <p className="mt-2 text-xs text-muted">
                Preview: {formatDateForDisplay(formData.date)}
              </p>
            )}
          </div>
          <div>
            <label className={`block ${labelClass}`}>
              Venue *
            </label>
            <input
              type="text"
              name="venue"
              value={formData.venue}
              onChange={handleChange}
              placeholder="e.g., Galadari Hotel, Colombo"
              required
              className="mt-2 min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted"
            />
          </div>
        </div>

        {/* Google Maps link */}
        <div>
          <label className={`block ${labelClass}`}>
            Google Maps Link (optional)
          </label>
          <input
            type="url"
            name="venueMapUrl"
            value={formData.venueMapUrl}
            onChange={handleChange}
            placeholder="e.g., https://maps.app.goo.gl/..."
            className="mt-2 min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted"
          />
          <p className="mt-2 text-xs text-muted">
            Paste the venue&apos;s share link from Google Maps for an exact pin. If left blank, guests get a map search for the venue name.
          </p>
        </div>

        {/* Template Selection */}
        <div>
          <label className={`block ${labelClass}`}>
            Invitation Template *
          </label>
          <select
            name="templateId"
            value={formData.templateId}
            onChange={handleChange}
            required
            className="mt-2 min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-ink"
          >
            <option value="">Select a template...</option>
            {Object.entries(WEDDING_TEMPLATES).map(([id, template]) => (
              <option key={id} value={id}>
                {template.name} (Template {id})
              </option>
            ))}
          </select>
          <p className="mt-2 text-xs text-muted">
            Choose the design and color scheme for your invitation
          </p>
        </div>

        {/* Hosts and RSVP rules (all optional) */}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={`block ${labelClass}`}>
            Hosts’ line (optional)
            <input
              type="text"
              placeholder="e.g., Mr. & Mrs. Sunil Perera"
              maxLength={160}
              name="hosts"
              value={formData.hosts}
              onChange={handleChange}
              className="mt-2 min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted"
            />
          </label>
          <label className={`block ${labelClass}`}>
            Partner A is the
            <select name="partnerARole" value={formData.partnerARole} onChange={handleChange}
              className="mt-2 min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted">
              <option value="">Not specified</option>
              <option value="bride">Bride</option>
              <option value="groom">Groom</option>
            </select>
          </label>
          <label className={`block ${labelClass}`}>
            RSVP deadline (default: 7 days before)
            <input
              type="date"
              name="rsvpDeadline"
              value={formData.rsvpDeadline}
              onChange={handleChange}
              className="mt-2 min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted"
            />
          </label>
          <label className={`block ${labelClass}`}>
            Max guests per invitation (default: 10)
            <input
              type="number"
              min={1}
              max={20}
              name="maxGuests"
              value={formData.maxGuests}
              onChange={handleChange}
              className="mt-2 min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted"
            />
          </label>
        </div>

        {/* RSVP PIN */}
        <div>
          <label className={`block ${labelClass}`}>
            RSVP Dashboard PIN *
          </label>
          <input
            type="text"
            name="rsvpPin"
            value={formData.rsvpPin}
            onChange={handleChange}
            placeholder="e.g., 1234"
            required
            minLength={4}
            className="mt-2 min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted"
          />
          <p className="mt-2 text-xs text-muted">
            Minimum 4 characters. Use this to access your RSVP dashboard.
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div role="alert" className={errorClass}>
            {error}
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="rounded-lg border border-primary bg-panel-ink px-4 py-3 text-sm text-primary">
            {success}
          </div>
        )}

        {/* Buttons */}
        <div className="flex gap-3 pt-4">
          <Button type="submit" variant="primary" disabled={loading} className="flex-1">
            {loading ? (edit ? "Saving..." : "Creating...") : edit ? "Save changes" : "Create Wedding"}
          </Button>
          <ButtonLink href={edit ? "/admin/weddings" : "/admin"}>Cancel</ButtonLink>
        </div>
      </form>

      {/* Info Box */}
      {edit ? null : (
      <div className="mt-8 rounded-lg border border-primary bg-panel-ink p-4">
        <h3 className="text-sm font-semibold text-primary">After Creating</h3>
        <ul className="mt-3 space-y-2 text-sm text-primary">
          <li className="flex items-center gap-2"><span>✓</span> Your invitation will be live at /{formData.partnerA && formData.partnerB ? `${formData.partnerA.toLowerCase()}-${formData.partnerB.toLowerCase()}` : "your-names"}</li>
          <li className="flex items-center gap-2"><span>✓</span> Share the invitation URL with guests to collect RSVPs</li>
          <li className="flex items-center gap-2"><span>✓</span> Use your PIN to access the RSVP dashboard</li>
          <li className="flex items-center gap-2"><span>✓</span> Set up seating arrangements from the RSVP dashboard</li>
        </ul>
      </div>
      )}
    </div>
  );
}
