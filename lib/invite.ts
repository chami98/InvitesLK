/** The ?invite= value is typed by anyone who can edit a link, so treat it as hostile text. */
const MAX_LENGTH = 60;

/** Returns a clean, plain-text guest name, or "" when there isn't a usable one. */
export function sanitizeInviteName(raw: string | string[] | undefined): string {
  const value = (Array.isArray(raw) ? raw[0] : raw)?.normalize("NFC") ?? "";
  // Links are how a spoofed greeting would send guests elsewhere.
  if (/:\/\/|www\.|\.(com|net|org|lk|io|ly|me)\b/i.test(value)) return "";
  const cleaned = value
    // Letters, marks and digits from any script, plus the joiners Sinhala needs.
    // Everything else (markup, bidi overrides, control characters, emoji) is dropped.
    .replace(/[^\p{L}\p{M}\p{N}\u200C\u200D &.,'’()\-]+/gu, " ")
    // Stacked combining marks can spill over the layout.
    .replace(/(\p{M}{3})\p{M}+/gu, "$1")
    .replace(/\s+/g, " ")
    .trim();
  return /[\p{L}\p{N}]/u.test(cleaned)
    ? Array.from(cleaned).slice(0, MAX_LENGTH).join("").trim()
    : "";
}
