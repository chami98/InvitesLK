"use client";

import { useEffect, useState } from "react";

/** Current time, starting from the server's value so hydration matches. */
export function useNow(initialNow: number, intervalMs = 30_000) {
  const [now, setNow] = useState(initialNow);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, intervalMs);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, [intervalMs]);
  return now;
}
