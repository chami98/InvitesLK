import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/** One demo wedding per template. */
const TEMPLATES = [
  "supun-thilini", "kasun-dilrukshi", "damsarani-supun", "nuwan-sachini", "ishara-chamara",
  "dinesh-priyanka", "roshan-hansika", "asela-manasha", "tharaka-sandali", "pasan-hiruni",
  "chamari-dilantha", "ravindu-amaya", "kavindi-shehan", "malinda-sithara", "thilina-devindi",
];
/** Well before every demo wedding, so each page is in its "upcoming" state. */
const NOW = new Date("2026-11-01T10:00:00+05:30");
const PLACEHOLDER = /\[\s*(?:[A-Z][^\]]*|[a-z]+[ '’][^\]]*)\]/;

const url = (slug: string) => `/${slug}?invite=Nuwan+Silva`;
const hero = (page: Page) => page.locator("#main > div").first();

async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .exclude("iframe")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
}

/** Reduced motion shows the card straight away, with nothing still animating. */
async function openCard(page: Page, slug: string) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.setFixedTime(NOW);
  await page.goto(url(slug));
  await page.evaluate(() => document.fonts.ready);
  await expect(page.getByRole("region", { name: "Invitation envelope" })).toHaveCount(0);
}

for (const slug of TEMPLATES) {
  test(`${slug}: envelope`, async ({ page }) => {
    // A paused clock freezes the floating envelope on the same frame every run.
    await page.clock.install({ time: NOW });
    await page.goto(url(slug));
    await page.evaluate(() => document.fonts.ready);
    // axe needs a running clock, so it goes before the pause.
    await expectAccessible(page);
    await page.clock.pauseAt(new Date(NOW.getTime() + 60_000));
    await expect(page).toHaveScreenshot(`${slug}-envelope.png`);
  });

  test(`${slug}: opened`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await openCard(page, slug);
    expect(await page.locator("body").innerText()).not.toMatch(PLACEHOLDER);
    await expectAccessible(page);
    await expect(hero(page)).toHaveScreenshot(`${slug}-opened.png`, { maxDiffPixelRatio: 0 });
    expect(errors.filter((e) => !e.includes("Failed to load resource"))).toEqual([]);
  });

  test(`${slug}: RSVP dialog`, async ({ page }) => {
    await openCard(page, slug);
    const trigger = hero(page).getByRole("button", { name: "RSVP" });
    await trigger.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    expect(await dialog.innerText()).not.toMatch(PLACEHOLDER);
    await expectAccessible(page);
    await expect(dialog).toHaveScreenshot(`${slug}-rsvp.png`, { maxDiffPixelRatio: 0 });
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });
}
