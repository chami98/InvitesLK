import type { CoupleInvite } from "@/lib/data";

/** Formal opening lines, worded from the data so they never assume who is hosting. */
export function getHostCopy(couple: CoupleInvite) {
  const child =
    couple.partnerARole === "bride" ? "daughter" : couple.partnerARole === "groom" ? "son" : null;
  const hosts = couple.hosts?.trim();

  return {
    hosts: hosts || "Together with their families,",
    request: hosts ? "request the honour of your presence" : "we request the honour of your presence",
    occasion: hosts && child ? `at the marriage of their ${child}` : "at the marriage of",
  };
}
