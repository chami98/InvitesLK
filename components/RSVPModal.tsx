"use client";

import type { EventStatus } from "@/lib/event";
import { CalendarX2, CheckCircle2, Heart, Loader2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type Attendance = "attending" | "not_attending" | "maybe";
type Meal = "no_preference" | "vegetarian" | "non_vegetarian";
type Status = "idle" | "submitting" | "success" | "error";

type RSVPModalProps = {
  open: boolean;
  onClose: () => void;
  accentColor: string;
  foreground: string;
  surface?: string;
  inviteeName: string;
  coupleSlug: string;
  coupleLabel: string;
  maxGuests: number;
  event: EventStatus;
};

const ATTENDANCE_OPTIONS: { value: Attendance; label: string }[] = [
  { value: "attending", label: "Yes, I'll be there!" },
  { value: "not_attending", label: "Sending love, but I can't make it" },
  { value: "maybe", label: "I'll let you know" },
];

const MEAL_OPTIONS: { value: Meal; label: string }[] = [
  { value: "no_preference", label: "No preference" },
  { value: "vegetarian", label: "Vegetarian" },
  { value: "non_vegetarian", label: "Non-vegetarian" },
];

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select, textarea';

/** Native modal <dialog>: the rest of the page is inert while it is open and Escape closes it. */
export function RSVPModal(props: RSVPModalProps) {
  return props.open ? <RSVPDialog {...props} /> : null;
}

function RSVPDialog({
  onClose,
  accentColor,
  foreground,
  surface = "#ffffff",
  inviteeName,
  coupleSlug,
  coupleLabel,
  maxGuests,
  event,
}: RSVPModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(inviteeName === "Guest" ? "" : inviteeName);
  const [nameError, setNameError] = useState("");
  const [attendance, setAttendance] = useState<Attendance>("attending");
  const [partySize, setPartySize] = useState(1);
  const [meal, setMeal] = useState<Meal>("no_preference");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const successRef = useRef<HTMLDivElement>(null);

  const mutedFg = foreground + "cc";
  const borderColor = foreground + "33";
  const fieldStyle = {
    background: foreground + "08",
    border: `1px solid ${borderColor}`,
    color: foreground,
  };
  const labelClass = "block text-xs font-medium uppercase tracking-widest";
  const fieldClass = "min-h-11 w-full rounded-lg px-3.5 py-2.5 text-base sm:text-sm";

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);

  /** Keep Tab cycling inside the dialog rather than escaping to the browser chrome. */
  function trapFocus(e: React.KeyboardEvent<HTMLDialogElement>) {
    if (e.key !== "Tab") return;
    const items = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim()) {
      setNameError("Please enter your name.");
      nameRef.current?.focus();
      return;
    }
    setStatus("submitting");
    setErrorMsg("");

    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          coupleSlug,
          guestName: name.trim(),
          attendance,
          partySize,
          mealPreference: meal,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? "Something went wrong. Please try again.");
        setStatus("error");
      } else {
        setStatus("success");
      }
    } catch {
      setErrorMsg("Network error. Please check your connection and try again.");
      setStatus("error");
    }
  }

  const showSizeAndMeal = attendance !== "not_attending";
  const solidButton =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-6 text-sm font-medium transition hover:opacity-90 disabled:opacity-70";
  // Accent as a border with normal text colour stays readable on every theme.
  const solidStyle = { backgroundColor: foreground, color: surface };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="rsvp-title"
      onClose={onClose}
      onKeyDown={trapFocus}
      onClick={(e) => {
        if (e.target === e.currentTarget) dialogRef.current?.close();
      }}
      className="m-auto max-h-[90dvh] w-[min(92vw,440px)] overflow-y-auto rounded-2xl p-0 shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
      style={{ backgroundColor: surface, color: foreground }}
    >
      <div>
        <div
          className="flex items-center justify-between gap-4 px-6 pb-3 pt-4"
          style={{ borderBottom: `1px solid ${borderColor}` }}
        >
          <div className="flex items-center gap-2">
            <Heart className="h-5 w-5 shrink-0" style={{ color: accentColor }} aria-hidden />
            <h2 id="rsvp-title" className="text-lg font-semibold tracking-tight">
              RSVP
            </h2>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="flex h-11 w-11 items-center justify-center rounded-full"
            aria-label="Close RSVP dialog"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        {status === "success" ? (
          <div
            ref={successRef}
            tabIndex={-1}
            role="status"
            className="flex flex-col items-center gap-4 px-6 py-10 text-center outline-none"
          >
            <CheckCircle2 className="h-12 w-12" style={{ color: accentColor }} aria-hidden />
            <p className="text-lg font-semibold">Thank you, {name.trim()}!</p>
            <p className="text-sm" style={{ color: mutedFg }}>
              {attendance === "attending"
                ? `We've saved your place${partySize > 1 ? ` for ${partySize}` : ""}. We can't wait to celebrate with you.`
                : attendance === "not_attending"
                  ? "You'll be missed. Thank you for letting us know."
                  : "Noted as a maybe. We hope to see you there!"}
            </p>
            <button type="button" onClick={() => dialogRef.current?.close()} className={solidButton} style={solidStyle}>
              Close
            </button>
          </div>
        ) : !event.rsvpOpen ? (
          <div className="flex flex-col items-center gap-4 px-6 py-10 text-center">
            <CalendarX2 className="h-10 w-10" style={{ color: accentColor }} aria-hidden />
            <p className="text-lg font-semibold">
              {event.phase === "past" ? "The celebration has passed" : "RSVPs are now closed"}
            </p>
            <p className="text-sm" style={{ color: mutedFg }}>
              {event.phase === "past"
                ? `Thank you for thinking of ${coupleLabel}. We're so grateful for your love and wishes.`
                : `Replies closed on ${event.rsvpDeadlineLabel}. If your plans have changed, please contact ${coupleLabel} or their family directly.`}
            </p>
            <button type="button" onClick={() => dialogRef.current?.close()} className={solidButton} style={solidStyle}>
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-5 px-6 pb-6 pt-4">
            {event.rsvpDeadlineLabel ? (
              <p className="text-sm" style={{ color: mutedFg }}>
                Please reply by {event.rsvpDeadlineLabel}.
              </p>
            ) : null}
            <div className="space-y-1.5">
              <label htmlFor="rsvp-name" className={labelClass}>
                Your name
              </label>
              <input
                ref={nameRef}
                id="rsvp-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setNameError("");
                }}
                placeholder="Full name"
                maxLength={120}
                required
                aria-invalid={!!nameError}
                aria-describedby={nameError ? "rsvp-name-error" : undefined}
                className={fieldClass}
                style={fieldStyle}
              />
              {nameError ? (
                <p id="rsvp-name-error" role="alert" className="text-sm font-medium">
                  ⚠ {nameError}
                </p>
              ) : null}
            </div>

            <fieldset>
              <legend className={labelClass}>Will you attend?</legend>
              <div className="mt-2 space-y-2">
                {ATTENDANCE_OPTIONS.map((opt) => (
                  <label
                    key={opt.value}
                    className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm"
                    style={{
                      border: `1px solid ${attendance === opt.value ? accentColor : borderColor}`,
                      background: attendance === opt.value ? accentColor + "1f" : foreground + "08",
                    }}
                  >
                    <input
                      type="radio"
                      name="attendance"
                      value={opt.value}
                      aria-label={opt.label}
                      checked={attendance === opt.value}
                      onChange={() => setAttendance(opt.value)}
                      className="h-4 w-4 shrink-0"
                      style={{ accentColor }}
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            {showSizeAndMeal ? (
              <>
                {maxGuests > 1 ? (
                  <div className="space-y-1.5">
                    <label htmlFor="rsvp-party" className={labelClass}>
                      Number of guests (including you)
                    </label>
                    <select
                      id="rsvp-party"
                      value={partySize}
                      onChange={(e) => setPartySize(Number(e.target.value))}
                      className={fieldClass}
                      style={fieldStyle}
                    >
                      {Array.from({ length: maxGuests }, (_, i) => i + 1).map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? "guest" : "guests"}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <p className="text-sm">This invitation is for one guest.</p>
                )}
                <div className="space-y-1.5">
                  <label htmlFor="rsvp-meal" className={labelClass}>
                    Meal preference
                  </label>
                  <select
                    id="rsvp-meal"
                    value={meal}
                    onChange={(e) => setMeal(e.target.value as Meal)}
                    className={fieldClass}
                    style={fieldStyle}
                  >
                    {MEAL_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            ) : null}

            <div className="space-y-1.5">
              <label htmlFor="rsvp-message" className={labelClass}>
                Leave a message <span className="normal-case tracking-normal">(optional)</span>
              </label>
              <textarea
                id="rsvp-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your wishes or a note for the couple…"
                rows={3}
                maxLength={500}
                className="w-full resize-none rounded-lg px-3.5 py-2.5 text-base sm:text-sm"
                style={fieldStyle}
              />
              <p className="text-right text-xs" style={{ color: mutedFg }}>
                {message.length}/500
              </p>
            </div>

            {status === "error" ? (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
              >
                {errorMsg}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={status === "submitting"}
              className={`${solidButton} w-full`}
              style={solidStyle}
            >
              {status === "submitting" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                  Sending…
                </>
              ) : (
                "Send RSVP"
              )}
            </button>
          </form>
        )}
      </div>
    </dialog>
  );
}
