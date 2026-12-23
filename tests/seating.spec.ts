import { expect, test } from "@playwright/test";

test("seating data needs the couple's dashboard sign-in", async ({ request }) => {
  const slug = "supun-thilini";
  expect((await request.get(`/api/seating/tables?coupleSlug=${slug}`)).status()).toBe(401);
  expect((await request.get(`/api/seating/assign?coupleSlug=${slug}`)).status()).toBe(401);
  expect((await request.post("/api/seating/tables", { data: { coupleSlug: slug, tableNumber: 1, capacity: 8 } })).status()).toBe(401);
  expect((await request.post("/api/seating/assign", { data: { coupleSlug: slug, rsvpId: "x", tableId: null } })).status()).toBe(401);
});

test("after the PIN is accepted the seating routes no longer say 401", async ({ request }) => {
  const slug = "supun-thilini";
  const unlock = await request.post(`/api/dashboard/${slug}/unlock`, { data: { pin: "1426" }, headers: { "x-forwarded-for": "10.7.7.7" } });
  expect(unlock.status()).toBe(200);
  // No database in the test setup, so a signed-in request gets past the check and fails later, not with 401.
  expect((await request.get(`/api/seating/tables?coupleSlug=${slug}`)).status()).not.toBe(401);
  // A different couple's session does not unlock this one.
  expect((await request.get("/api/seating/tables?coupleSlug=kasun-dilrukshi")).status()).toBe(401);
});
