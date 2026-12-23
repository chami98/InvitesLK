"use client";

import { ButtonLink, cardClass, errorClass, serif } from "@/components/ui";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, Pencil, Trash2, Eye, MessageCircle, Copy } from "lucide-react";
import type { CoupleRecord } from "@/lib/supabase";

export default function AdminWeddingsPage() {
  const [weddings, setWeddings] = useState<CoupleRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  useEffect(() => {
    const fetchWeddings = async () => {
      try {
        const res = await fetch("/api/couples");
        if (!res.ok) throw new Error("Failed to fetch weddings");

        const { couples } = await res.json();
        // Filter to only show database-created couples (not mock data)
        const dbCouples = couples.filter((c: any) => c.id && !c.gallery);
        setWeddings(dbCouples);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load weddings");
      } finally {
        setLoading(false);
      }
    };

    fetchWeddings();
  }, []);

  const handleDelete = async (id: string, slug: string) => {
    const confirmed = confirm(
      `Are you sure you want to delete "${slug}"? This action cannot be undone.`
    );
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/couples?coupleId=${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete wedding");
      }

      // Remove from UI
      setWeddings(weddings.filter((w) => w.id !== id));
    } catch (err) {
      alert(
        `Failed to delete wedding: ${err instanceof Error ? err.message : "Unknown error"}`
      );
    }
  };

  const handleCopyLink = (slug: string) => {
    const url = `${typeof window !== "undefined" ? window.location.origin : ""}/${slug}`;
    navigator.clipboard.writeText(url);
    setCopiedSlug(slug);
    setTimeout(() => setCopiedSlug(null), 2000);
  };

  const handleWhatsAppShare = (slug: string, names: string) => {
    const url = `${typeof window !== "undefined" ? window.location.origin : ""}/${slug}`;
    const message = `🎉 You're invited to ${names}'s wedding! Check out our invitation: ${url}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-muted">Loading weddings...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl text-ink" style={serif}>Manage Weddings</h1>
          <p className="mt-2 text-muted">
            {weddings.length} wedding{weddings.length !== 1 ? "s" : ""} created
          </p>
        </div>
        <ButtonLink href="/admin/create-wedding" variant="primary">
          + Create New
        </ButtonLink>
      </div>

      {error && (
        <div role="alert" className={errorClass}>
          {error}
        </div>
      )}

      {/* Weddings List */}
      {weddings.length === 0 ? (
        <div className={`${cardClass} py-16 text-center`}>
          <p className="text-muted">No weddings created yet</p>
          <Link
            href="/admin/create-wedding"
            className="mt-4 inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4"
          >
            Create your first wedding →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {weddings.map((wedding) => (
            <div
              key={wedding.id}
              className={cardClass}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <h2 className="font-semibold text-ink">
                    {wedding.partner_a} &amp; {wedding.partner_b}
                  </h2>
                  <div className="mt-3 grid gap-2 text-sm text-muted sm:grid-cols-2">
                    <p>📅 {wedding.date}</p>
                    <p>📍 {wedding.venue}</p>
                    <p className="font-mono">🔗 /{wedding.slug}</p>
                    <p>🎨 Template {wedding.template_id}</p>
                  </div>
                  <p className="mt-3 text-xs text-muted">
                    Created {new Date(wedding.created_at).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/admin/weddings/${wedding.id}/edit`}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted hover:text-primary hover:bg-hover"
                    title="Edit wedding"
                    aria-label={`Edit ${wedding.partner_a} & ${wedding.partner_b}`}
                  >
                    <Pencil size={16} aria-hidden />
                  </Link>
                  <a
                    href={`/${wedding.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted hover:text-primary hover:bg-hover"
                    title="View invitation"
                    aria-label="View invitation"
                  >
                    <Eye size={16} />
                  </a>
                  <a
                    href={`/${wedding.slug}/dashboard`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted hover:text-primary hover:bg-hover"
                    title="Open couple dashboard"
                    aria-label="Open couple dashboard"
                  >
                    <ExternalLink size={16} />
                  </a>
                  <button
                    onClick={() => handleCopyLink(wedding.slug)}
                    className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg ${
                      copiedSlug === wedding.slug
                        ? "text-primary bg-panel-ink"
                        : "text-muted hover:text-ink hover:bg-hover"
                    }`}
                    title="Copy invitation link"
                    aria-label="Copy invitation link"
                  >
                    <Copy size={16} />
                  </button>
                  <button
                    onClick={() =>
                      handleWhatsAppShare(
                        wedding.slug,
                        `${wedding.partner_a} & ${wedding.partner_b}`
                      )
                    }
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted hover:text-primary hover:bg-hover"
                    title="Share on WhatsApp"
                    aria-label="Share on WhatsApp"
                  >
                    <MessageCircle size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(wedding.id, wedding.slug)}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted hover:text-danger hover:bg-danger-soft"
                    title="Delete wedding"
                    aria-label="Delete wedding"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
