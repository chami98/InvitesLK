/** Keeps "December 19, 2026" on one line; only the weekday may wrap onto its own. */
export function WeddingDate({ date }: { date: string }) {
  const [, weekday = "", rest = date] = /^([A-Za-z]+,\s*)(.*)$/.exec(date) ?? [];
  return (
    <>
      {weekday}
      <span className="whitespace-nowrap">{rest}</span>
    </>
  );
}
