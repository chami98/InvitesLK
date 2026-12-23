/** Only a signed-in admin may see a couple's dashboard PIN. */
export function withoutPin<T extends object>(couple: T, admin: boolean): T {
  if (admin) return couple;
  const { rsvp_pin: _db, rsvpPin: _demo, ...rest } = couple as Record<string, unknown>;
  void _db;
  void _demo;
  return rest as T;
}

