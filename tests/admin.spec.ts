import { expect, test } from "@playwright/test";

const body = { partnerA: "Test", partnerB: "Person", date: "Friday, February 26, 2027", venue: "Hall", templateId: "1", rsvpPin: "1234" };

test("creating and deleting weddings needs an admin sign-in", async ({ request }) => {
  const create = await request.post("/api/couples", { data: body });
  expect(create.status()).toBe(401);
  const remove = await request.delete("/api/couples?coupleId=1");
  expect(remove.status()).toBe(401);
});

test("admin session: wrong PIN is refused, right PIN signs in and out", async ({ request }) => {
  expect((await (await request.get("/api/admin/session")).json()).ok).toBe(false);
  const bad = await request.post("/api/admin/session", { data: { pin: "nope" }, headers: { "x-forwarded-for": `10.0.0.${Math.floor(Math.random() * 200)}` } });
  expect(bad.status()).toBe(401);
  const good = await request.post("/api/admin/session", { data: { pin: "test-only-admin-pin" }, headers: { "x-forwarded-for": "10.9.9.9" } });
  expect(good.status()).toBe(200);
  expect((await (await request.get("/api/admin/session")).json()).ok).toBe(true);
  // Signed in: the request now passes the admin check and fails later on the database, not with 401.
  expect((await request.post("/api/couples", { data: {} })).status()).toBe(400);
  await request.delete("/api/admin/session");
  expect((await (await request.get("/api/admin/session")).json()).ok).toBe(false);
});
