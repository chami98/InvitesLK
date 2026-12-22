"use client";

import { DASHBOARD_TEXT, fill } from "@/lib/dashboard-i18n";
import { LOCALES, type Locale } from "@/lib/i18n";
import { useRef, useState } from "react";
import { DashboardView } from "./DashboardView";

export type DashboardCouple = {
  slug: string;
  names: string;
  date: string;
  venue: string;
  locale: Locale;
  phase: "upcoming" | "today" | "past";
  startsAt: number | null;
  now: number;
};

const LANGUAGE_NAME: Record<Locale, string> = { en: "English", si: "සිංහල", ta: "தமிழ்" };

export function DashboardApp({ couple, initialUnlocked }: { couple: DashboardCouple; initialUnlocked: boolean }) {
  const [unlocked, setUnlocked] = useState(initialUnlocked);
  const [locale, setLocale] = useState<Locale>(couple.locale);
  const t = DASHBOARD_TEXT[locale];

  async function signOut() {
    await fetch(`/api/dashboard/${couple.slug}/unlock`, { method: "DELETE" }).catch(() => null);
    setUnlocked(false);
  }

  const languagePicker = (
    <label className="flex items-center gap-2 text-sm text-stone-600">
      <span>{t.language}</span>
      <select
        value={locale}
        onChange={(e) => setLocale(e.target.value as Locale)}
        className="min-h-11 rounded-lg border border-stone-300 bg-white px-2 text-stone-900"
      >
        {LOCALES.map((l) => (
          <option key={l} value={l}>
            {LANGUAGE_NAME[l]}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <div
      className="min-h-dvh bg-stone-50 text-stone-900"
      lang={locale}
      style={{ fontFamily: locale === "si" ? "var(--font-noto-sinhala), var(--font-inter), sans-serif" : locale === "ta" ? "var(--font-noto-tamil), var(--font-inter), sans-serif" : undefined }}
    >
      {unlocked ? (
        <DashboardView
          couple={couple}
          t={t}
          locale={locale}
          languagePicker={languagePicker}
          onSignOut={signOut}
          onLocked={() => setUnlocked(false)}
        />
      ) : (
        <Gate couple={couple} t={t} languagePicker={languagePicker} onUnlocked={() => setUnlocked(true)} />
      )}
    </div>
  );
}

function Gate({
  couple,
  t,
  languagePicker,
  onUnlocked,
}: {
  couple: DashboardCouple;
  t: (typeof DASHBOARD_TEXT)["en"];
  languagePicker: React.ReactNode;
  onUnlocked: () => void;
}) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/dashboard/${couple.slug}/unlock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      if (res.ok) return onUnlocked();
      const body = await res.json().catch(() => ({}));
      setPin("");
      if (body.error === "too_many_attempts") setError(fill(t.tooMany, { n: Math.max(1, Math.ceil((body.retryAfter ?? 60) / 60)) }));
      else if (body.error === "not_configured") setError(t.notConfigured);
      else setError(t.wrongPin);
      input.current?.focus();
    } catch {
      setError(t.networkError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-4 py-10">
      <div className="mb-4 flex justify-end">{languagePicker}</div>
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl text-stone-900" style={{ fontFamily: "var(--font-playfair), serif" }}>
          {t.title}
        </h1>
        <p className="mt-1 font-medium text-stone-700">{couple.names}</p>
        <p className="mt-3 text-sm text-stone-600">{t.gateIntro}</p>
        <form onSubmit={submit} className="mt-5">
          <label htmlFor="dash-pin" className="text-sm font-medium text-stone-800">
            {t.pinLabel}
          </label>
          <input
            id="dash-pin"
            ref={input}
            type="password"
            inputMode="numeric"
            autoComplete="off"
            maxLength={8}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "dash-pin-error" : undefined}
            className="mt-1 min-h-12 w-full rounded-lg border border-stone-300 px-3 text-center text-lg tracking-widest"
          />
          <p id="dash-pin-error" role="alert" className="mt-2 min-h-5 text-sm text-red-700">
            {error}
          </p>
          <button
            type="submit"
            disabled={pin.length === 0 || busy}
            className="mt-3 min-h-12 w-full rounded-lg bg-emerald-800 px-4 font-semibold text-white hover:bg-emerald-900 disabled:opacity-50"
          >
            {t.unlock}
          </button>
        </form>
      </div>
      <p className="mt-4 text-center text-xs text-stone-600">{t.privacy}</p>
    </main>
  );
}
