import { expect, test } from "@playwright/test";

const DEMO = "/dinesh-priyanka?invite=Nuwan+Silva"; // December 26, 2026

for (const [when, heading, dialogText] of [
  ["2026-12-01T10:00:00+05:30", "Until the big day", "Please reply by December 19, 2026."],
  ["2026-12-20T10:00:00+05:30", "Until the big day", "RSVPs are now closed"],
  ["2026-12-26T10:00:00+05:30", "Today’s the day", "RSVPs are now closed"],
  ["2026-12-27T00:30:00+05:30", "Thank you for celebrating with us", "The celebration has passed"],
]) {
  test(`event state at ${when}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.clock.setFixedTime(new Date(when));
    await page.goto(DEMO);
    await expect(page.locator("#countdown-heading")).toHaveText(heading);
    await page.locator("#main > div").first().getByRole("button", { name: "RSVP" }).click();
    await expect(page.getByRole("dialog")).toContainText(dialogText);
  });
}

test("envelope opens from the keyboard and music waits to be asked", async ({ page }) => {
  let audioRequests = 0;
  page.on("request", (r) => r.url().endsWith(".mp3") && audioRequests++);
  await page.goto(DEMO);
  const envelope = page.getByRole("region", { name: "Invitation envelope" });
  await envelope.getByRole("button").focus();
  await page.keyboard.press("Enter");
  await expect(envelope).toHaveCount(0);
  expect(audioRequests).toBe(0);
  await page.getByRole("button", { name: "Play music" }).click();
  await expect(page.getByRole("button", { name: "Pause music" })).toHaveAttribute("aria-pressed", "true");
  expect(audioRequests).toBeGreaterThan(0);
});

test("a hostile invite name stays out of tags and falls back to Dear Guest", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/kasun-dilrukshi?invite=" + encodeURIComponent("<b>Win</b> at evil.com"));
  await expect(page.locator("#main > div").first()).toContainText("Dear Guest");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await page.goto("/kasun-dilrukshi?invite=SecretName");
  const head = await page.locator("head").evaluate((el) =>
    Array.from(el.querySelectorAll("meta, title"), (n) => n.outerHTML).join(""),
  );
  expect(head).not.toContain("SecretName");
});

test("landing page lists each design once and has no overflow", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#designs ul > li")).toHaveCount(15);
  await page.getByRole("button", { name: "Dark", exact: true }).click();
  await expect(page.locator("#designs ul > li")).toHaveCount(4);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});

test("unknown invitations get the branded 404", async ({ page }) => {
  const response = await page.goto("/no-such-couple");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("link", { name: /back to the invites/i })).toBeVisible();
});

test("pricing compares plans, fits narrow screens and links to contact without a number", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/");
  const pricing = page.locator("#pricing");
  const toggle = pricing.getByRole("button", { name: "Compare all features" });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(pricing.getByRole("table")).toBeHidden();
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(pricing.getByRole("table")).toBeVisible();
  for (const name of ["Essential", "Classic", "Signature"]) {
    await expect(pricing.getByRole("link", { name: `Choose ${name}` })).toHaveAttribute("href", /^(#contact|https:\/\/wa\.me\/\d+\?text=)/);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});
