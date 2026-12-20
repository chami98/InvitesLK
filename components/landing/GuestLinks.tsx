"use client";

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

  const field = "mt-2 w-full rounded-xl border border-slate-500 bg-slate-900 px-4 py-3 text-base text-white";
  const button =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-slate-500 px-4 text-sm font-medium text-white hover:border-white";

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-slate-700 bg-slate-800/60 p-6">
      <label className="block text-sm font-medium text-slate-200">
        Sample wedding
        <select value={slug} onChange={(e) => setSlug(e.target.value)} className={field}>
          {weddings.map((w) => (
            <option key={w.slug} value={w.slug}>
              {w.label}
            </option>
          ))}
        </select>
      </label>
      <label className="mt-4 block text-sm font-medium text-slate-200">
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
              <li key={`${name}-${i}`} className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-900 p-3">
                <span className="min-w-0 flex-1 truncate text-sm text-white">{name}</span>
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
