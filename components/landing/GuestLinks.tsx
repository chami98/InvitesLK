"use client";

import { buttonClass, inputClass } from "@/components/ui";
import { guestLink, whatsappGuestMessage } from "@/lib/share";
import { Check, Copy } from "lucide-react";
import { useState } from "react";

type Wedding = { slug: string; label: string };

/** Type guest names, get a personal link for each. Nothing is stored or sent anywhere. */
export function GuestLinks({ weddings }: { weddings: Wedding[] }) {
  const [slug, setSlug] = useState(weddings[0]?.slug ?? "");
  const [input, setInput] = useState("");
  const [copied, setCopied] = useState("");

  const wedding = weddings.find((w) => w.slug === slug);
  const names = input.split("\n").map((n) => n.trim()).filter(Boolean).slice(0, 200);
  const urlFor = (name: string) => guestLink(window.location.origin, slug, name);

  async function copy(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      window.setTimeout(() => setCopied(""), 2000);
    } catch {
      setCopied("");
      window.prompt("Copy this link:", text);
    }
  }

  const field = `${inputClass} mt-2 py-2 text-base`;
  const button = buttonClass("secondary");

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-6">
      <label className="block text-sm font-medium text-ink">
        Sample wedding
        <select value={slug} onChange={(e) => setSlug(e.target.value)} className={field}>
          {weddings.map((w) => (
            <option key={w.slug} value={w.slug}>
              {w.label}
            </option>
          ))}
        </select>
      </label>
      <label className="mt-4 block text-sm font-medium text-ink">
        Guest names, one per line
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={4}
          placeholder={"Mr. & Mrs. Perera\nNuwan Silva"}
          className={field}
        />
      </label>

      {names.length ? (
        <>
          <ul className="mt-5 space-y-2">
            {names.map((name, i) => (
              <li key={`${name}-${i}`} className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-app p-3">
                <span className="min-w-0 flex-1 truncate text-sm text-ink">{name}</span>
                <button
                  type="button"
                  className={button}
                  onClick={() => copy(String(i), urlFor(name))}
                  aria-label={`${copied === String(i) ? "Copied" : "Copy"} link for ${name}`}
                >
                  {copied === String(i) ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
                  {copied === String(i) ? "Copied" : "Copy"}
                </button>
                <button
                  type="button"
                  className={button}
                  aria-label={`WhatsApp ${name}`}
                  onClick={() =>
                    window.open(
                      `https://wa.me/?text=${encodeURIComponent(whatsappGuestMessage(name, wedding?.label ?? "", urlFor(name)))}`,
                      "_blank",
                      "noopener,noreferrer",
                    )
                  }
                >
                  WhatsApp
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className={`${button} mt-4 w-full`}
            onClick={() => copy("all", names.map((n) => `${n}\t${urlFor(n)}`).join("\n"))}
          >
            {copied === "all" ? "Copied all" : "Copy all links"}
          </button>
        </>
      ) : null}
    </div>
  );
}
