"use client";

import { AppPage, Button } from "@/components/ui";
import { MOCK_COUPLES } from "@/lib/data";
import { guestLink, whatsappGuestMessage } from "@/lib/share";
import { Check, Copy, ExternalLink, Sparkles, Users } from "lucide-react";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";

export default function GeneratePage() {
  return (
    <Suspense>
      <GenerateContent />
    </Suspense>
  );
}

function GenerateContent() {
  const searchParams = useSearchParams();
  const slug = searchParams.get("couple") ?? "";
  const [namesInput, setNamesInput] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [allCopied, setAllCopied] = useState(false);

  const baseUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://inviteslk.vercel.app";

  const couple = MOCK_COUPLES.find((c) => c.slug === slug);

  const names = useMemo(
    () =>
      namesInput
        .split("\n")
        .map((n) => n.trim())
        .filter(Boolean),
    [namesInput],
  );

  const urls = useMemo(
    () =>
      names.map((name) => ({
        name,
        url: guestLink(baseUrl, slug, name),
      })),
    [names, slug, baseUrl],
  );

  function copyOne(url: string) {
    navigator.clipboard.writeText(url);
    setCopied(url);
    setTimeout(() => setCopied(null), 2000);
  }

  function copyAll() {
    const text = urls.map((u) => `${u.name}\t${u.url}`).join("\n");
    navigator.clipboard.writeText(text);
    setAllCopied(true);
    setTimeout(() => setAllCopied(false), 2000);
  }

  function shareWhatsApp(name: string, url: string) {
    if (!couple) return;
    const message = whatsappGuestMessage(name, `${couple.partnerA} & ${couple.partnerB}`, url);
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank");
  }

  if (!slug || !couple) {
    return (
      <AppPage>

        <header className="border-b border-line bg-surface px-6 py-10 text-center sm:px-10">
          <div className="inline-flex items-center justify-center gap-2 mb-4">
            <Sparkles className="text-primary" size={20} />
            <p className="text-xs font-semibold uppercase tracking-[0.38em] text-muted">
              InvitesLK
            </p>
            <Sparkles className="text-primary" size={20} />
          </div>
          <h1
            className="mt-2 text-4xl text-ink"
            style={{ fontFamily: "var(--font-playfair), serif" }}
          >
            Generate Invite URLs
          </h1>
          <p className="mt-2 text-sm text-muted">Create personalized invitation links for your guests</p>
        </header>

        <main className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
          <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-8 text-center">
            <Users className="mx-auto mb-4 text-primary" size={32} />
            <p className="text-sm text-ink-soft mb-3">
              Pass a couple slug via the{" "}
              <code className="rounded bg-hover px-2.5 py-1 text-primary font-mono text-xs">
                ?couple=
              </code>{" "}
              query parameter.
            </p>
            <p className="font-mono text-xs text-ink-soft bg-hover rounded px-4 py-3 inline-block">
              /generate?couple=damsarani-supun
            </p>
            <p className="mt-4 text-xs text-muted">
              Example: <span className="text-primary">inviteslk.vercel.app/generate?couple=supun-thilini</span>
            </p>
          </div>
        </main>
      </AppPage>
    );
  }

  return (
    <AppPage>

      {/* Header */}
      <header className="border-b border-line bg-surface px-6 py-10 text-center sm:px-10">
        <div className="inline-flex items-center justify-center gap-2 mb-4">
          <Sparkles className="text-primary" size={20} />
          <p className="text-xs font-semibold uppercase tracking-[0.38em] text-muted">
            InvitesLK
          </p>
          <Sparkles className="text-primary" size={20} />
        </div>
        <h1
          className="mt-2 text-4xl text-ink"
          style={{ fontFamily: "var(--font-playfair), serif" }}
        >
          {couple.partnerA} &amp; {couple.partnerB}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {couple.date} · {couple.venue}
        </p>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        {/* Guest Names Input */}
        <section className="mb-8 rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-8">
          <div className="flex items-center gap-3 mb-5">
            <Users className="text-primary" size={24} />
            <div>
              <h2 className="text-lg font-semibold text-ink">Guest Names</h2>
              <p className="text-sm text-muted">one per line</p>
            </div>
          </div>
          <textarea
            value={namesInput}
            onChange={(e) => setNamesInput(e.target.value)}
            placeholder={"Mr. & Mrs. Rodrigo\nDr. Rajan & Family\nThe Perera Family"}
            rows={8}
            className="w-full resize-none rounded-lg border border-line-strong bg-surface px-3 py-3 font-mono text-sm text-ink placeholder:text-muted"
          />
          <p className="mt-3 text-xs text-muted">
            {names.length} guest{names.length !== 1 ? "s" : ""} registered
          </p>
        </section>

        {/* Generated URLs */}
        {urls.length > 0 && (
          <section className="rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Sparkles className="text-primary" size={24} />
                <div>
                  <h2 className="text-lg font-semibold text-ink">Generated Links</h2>
                  <p className="text-sm text-muted">{urls.length} personalized invitation{urls.length !== 1 ? "s" : ""}</p>
                </div>
              </div>
              <Button variant="primary" onClick={copyAll}>
                {allCopied ? (
                  <>
                    <Check size={16} aria-hidden />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy size={16} />
                  </>
                )}
              </Button>
            </div>

            <ul className="space-y-3">
              {urls.map(({ name, url }) => (
                <li
                  key={name}
                  className="rounded-xl border border-line bg-app p-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-ink">{name}</p>
                      <p className="mt-2 break-all font-mono text-xs text-muted">
                        {url}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-2 items-center">
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted hover:text-primary hover:bg-hover"
                        title="Open invitation"
                      >
                        <ExternalLink size={16} />
                      </a>
                      <button
                        onClick={() => copyOne(url)}
                        className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg ${
                          copied === url
                            ? "text-primary bg-panel-ink"
                            : "text-muted hover:text-ink hover:bg-hover"
                        }`}
                        title="Copy URL"
                      >
                        {copied === url ? (
                          <Check size={16} />
                        ) : (
                          <Copy size={16} />
                        )}
                      </button>
                      <button
                        onClick={() => shareWhatsApp(name, url)}
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted hover:text-primary hover:bg-hover"
                        title="Share on WhatsApp"
                      >
                        <WhatsAppIcon size={16} />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Empty State */}
        {names.length === 0 && (
          <section className="text-center">
            <Users className="mx-auto mb-4 text-muted" size={48} />
            <p className="text-muted">Enter guest names above to generate personalized invitation links</p>
          </section>
        )}
      </main>
    </AppPage>
  );
}
