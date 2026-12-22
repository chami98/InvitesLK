import { expect, test, type Page } from "@playwright/test";
import {
  catererText,
  csvCell,
  earlyReplyShare,
  filterRows,
  repliesPerDay,
  summarise,
  toCsv,
  type DashboardRow,
} from "../lib/dashboard";
import { createSession, verifySession } from "../lib/dashboard-auth";

const row = (over: Partial<DashboardRow>): DashboardRow => ({
  id: String(Math.random()),
  guest_name: "Guest",
  attendance: "attending",
  party_size: 1,
  meal_preference: "no_preference",
  message: null,
  submitted_at: "2026-12-01T05:00:00Z",
  ...over,
});

const ROWS: DashboardRow[] = [
  row({ id: "1", guest_name: "Nimal Perera", party_size: 3, meal_preference: "vegetarian", message: "So happy for you both!", submitted_at: "2026-12-03T05:00:00Z" }),
  row({ id: "2", guest_name: "Kamala Silva", party_size: 2, meal_preference: "non_vegetarian", submitted_at: "2026-12-02T05:00:00Z" }),
  row({ id: "3", guest_name: "Ruwan", attendance: "maybe", party_size: 4, submitted_at: "2026-12-02T06:00:00Z" }),
  row({ id: "4", guest_name: "=HYPERLINK(\"http://x\")", attendance: "not_attending", party_size: 5, message: "Sorry, we can't come", submitted_at: "2026-12-01T05:00:00Z" }),
];

test.describe("dashboard maths", () => {
  test("counts people, not replies, and applies a meal to the whole party", () => {
    const s = summarise(ROWS);
    expect(s).toMatchObject({ replies: 4, attendingReplies: 2, maybeReplies: 1, declinedReplies: 1, attendingPeople: 5, maybePeople: 4 });
    expect(s.meals).toEqual({ vegetarian: 3, non_vegetarian: 2, no_preference: 0 });
    expect(catererText("A & B", s)).toContain("Attending: 5 guests");
  });

  test("filters by status and by name or message", () => {
    expect(filterRows(ROWS, "maybe", "").map((r) => r.id)).toEqual(["3"]);
    expect(filterRows(ROWS, "all", "so happy").map((r) => r.id)).toEqual(["1"]);
    expect(filterRows(ROWS, "attending", "ruwan")).toEqual([]);
  });

  test("CSV escapes quotes and neutralises spreadsheet formulas", () => {
    expect(csvCell('say "hi", ok')).toBe('"say ""hi"", ok"');
    expect(csvCell("=1+1")).toBe("'=1+1");
    expect(csvCell("-5")).toBe("'-5");
    const csv = toCsv(ROWS);
    expect(csv.startsWith("\uFEFFName,Reply,Guests,Meal,Message,Replied at")).toBe(true);
    expect(csv).toContain("\"'=HYPERLINK(\"\"http://x\"\")\"");
    expect(csv.split("\r\n")).toHaveLength(5);
  });

  test("replies per day fills empty days; early share needs enough replies", () => {
    const days = repliesPerDay(ROWS);
    expect(days.map((d) => d.count)).toEqual([1, 2, 1]);
    expect(earlyReplyShare(ROWS)).toBeNull();
    const many = Array.from({ length: 10 }, (_, i) => row({ submitted_at: `2026-12-0${i < 8 ? 1 : 9}T05:00:00Z` }));
    expect(earlyReplyShare(many)).toBe(0.8);
  });

  test("sessions are tied to the couple and the PIN, and expire", () => {
    const now = Date.now();
    const value = createSession("a-b", "1234", now)!;
    expect(verifySession("a-b", "1234", value, now)).toBe(true);
    expect(verifySession("other", "1234", value, now)).toBe(false);
    expect(verifySession("a-b", "9999", value, now)).toBe(false);
    expect(verifySession("a-b", "1234", value, now + 13 * 3600 * 1000)).toBe(false);
    expect(verifySession("a-b", "1234", value.replace(/.$/, "0"), now)).toBe(false);
    expect(verifySession("a-b", "1234", undefined, now)).toBe(false);
  });
});

// Demo couples need no database, so the PIN flow works in tests. Replies are mocked at the network edge.
const SLUG = "supun-thilini";
const PIN = "1426";

async function unlock(page: Page, slug = SLUG, pin = PIN) {
  await page.goto(`/${slug}/dashboard`);
  await page.getByLabel("PIN").fill(pin);
  await page.getByRole("button", { name: "Unlock" }).click();
}

const mockReplies = (page: Page, rows: DashboardRow[]) =>
  page.route("**/api/dashboard/*/responses", (route) => route.fulfill({ json: { rows } }));

test.describe("dashboard access", () => {
  test("locked page and API reveal nothing", async ({ page, request }) => {
    const html = await (await request.get(`/${SLUG}/dashboard`)).text();
    expect(html).not.toContain(`"${PIN}"`);
    expect(html).not.toContain("Nimal Perera");
    const api = await request.get(`/api/dashboard/${SLUG}/responses`);
    expect(api.status()).toBe(401);
    await page.goto(`/${SLUG}/dashboard`);
    await expect(page.getByLabel("PIN")).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });

  test("wrong PIN is refused without hints", async ({ page }) => {
    await unlock(page, "kasun-dilrukshi", "0000");
    await expect(page.locator("#dash-pin-error")).toHaveText("That PIN is not correct.");
    await expect(page.getByLabel("PIN")).toHaveValue("");
  });

  test("repeated wrong PINs are slowed down", async ({ request }, testInfo) => {
    // A visitor and a couple of their own per project, so parallel runs cannot lock each other out.
    const mobile = testInfo.project.name === "mobile";
    const slug = mobile ? "damsarani-supun" : "nuwan-sachini";
    const headers = { "x-forwarded-for": mobile ? "203.0.113.10" : "203.0.113.20" };
    const statuses: number[] = [];
    for (let i = 0; i < 7; i++) {
      statuses.push((await request.post(`/api/dashboard/${slug}/unlock`, { data: { pin: "0000" }, headers })).status());
    }
    expect(statuses.slice(0, 5)).toEqual([401, 401, 401, 401, 401]);
    expect(statuses[6]).toBe(429);
  });

  test("old RSVP pages send people to the dashboard, and seating needs a session", async ({ page }) => {
    await page.goto(`/rsvp/${SLUG}`);
    await expect(page).toHaveURL(new RegExp(`/${SLUG}/dashboard$`));
    await page.goto(`/rsvp/${SLUG}/seating`);
    await expect(page).toHaveURL(new RegExp(`/${SLUG}/dashboard$`));
  });
});

test.describe("dashboard with replies", () => {
  test("shows the headline, counts, meals, filters and messages", async ({ page }) => {
    await mockReplies(page, ROWS);
    await unlock(page);
    const summaryCards = page.locator(`[data-section="summary"]`);
    await expect(summaryCards.getByRole("button", { name: /Attending.*5 guests/ })).toBeVisible();
    await expect(summaryCards.getByRole("button", { name: /Declined.*1 reply/ })).toBeVisible();
    const meals = page.locator('[data-section="meals"]');
    await expect(meals.locator("dt", { hasText: /^Vegetarian$/ }).locator("xpath=following-sibling::dd")).toHaveText("3");
    await expect(page.getByText("So happy for you both!").first()).toBeVisible();

    const replies = page.locator('[data-section="replies"]');
    await replies.getByRole("button", { name: "Maybe" }).click();
    await expect(replies.getByText("Ruwan")).toBeVisible();
    await expect(replies.getByText("Nimal Perera")).toHaveCount(0);
    await replies.getByRole("button", { name: "All" }).click();
    await replies.getByRole("searchbox").fill("kamala");
    await expect(replies.getByText("Kamala Silva")).toBeVisible();
    await expect(replies.getByText("Ruwan")).toHaveCount(0);
  });

  test("capacity warning appears when attending guests exceed the limit", async ({ page }) => {
    await mockReplies(page, ROWS);
    await unlock(page);
    await page.getByLabel("Venue or catering limit (guests)").fill("4");
    await expect(page.locator("[role=alert]").filter({ hasText: "over your limit" })).toHaveText("You are 1 over your limit.");
    await page.getByLabel("Invitations sent").fill("10");
    await expect(page.locator("section").filter({ hasText: "Waiting" }).first()).toContainText("6");
  });

  test("CSV download contains every reply", async ({ page }) => {
    await mockReplies(page, ROWS);
    await unlock(page);
    const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download CSV" }).click()]);
    expect(download.suggestedFilename()).toBe(`${SLUG}-rsvps.csv`);
    const text = await (await import("node:fs/promises")).readFile((await download.path())!, "utf8");
    expect(text).toContain("Nimal Perera,attending,3,vegetarian,So happy for you both!");
  });

  test("empty state leads with the share kit", async ({ page }) => {
    await mockReplies(page, []);
    await unlock(page);
    await expect(page.getByRole("heading", { name: "No replies yet" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Share on WhatsApp" }).first()).toHaveAttribute("href", /^https:\/\/wa\.me\/\?text=/);
  });

  test("a failed load offers a retry", async ({ page }) => {
    let calls = 0;
    await page.route("**/api/dashboard/*/responses", (route) =>
      ++calls === 1 ? route.fulfill({ status: 502, json: { error: "load_failed" } }) : route.fulfill({ json: { rows: ROWS } }),
    );
    await unlock(page);
    await expect(page.getByText("Could not load replies.")).toBeVisible();
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.locator(`[data-section="summary"]`)).toBeVisible();
  });

  test("works in Sinhala and has no sideways scrolling at 360px", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await mockReplies(page, ROWS);
    await unlock(page);
    await page.getByLabel("Language").selectOption("si");
    await expect(page.getByRole("button", { name: "ඉවත් වන්න" })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("a stat card applies its filter, and the filter counts match", async ({ page }) => {
    await mockReplies(page, ROWS);
    await unlock(page);
    const replies = page.locator('[data-section="replies"]');
    await expect(replies.getByRole("button", { name: "All (4)" })).toBeVisible();
    await expect(replies.getByRole("button", { name: "Attending (2)" })).toBeVisible();
    await page.locator('[data-section="summary"]').getByRole("button", { name: /Maybe/ }).click();
    await expect(replies.getByRole("button", { name: "Maybe (1)" })).toHaveAttribute("aria-pressed", "true");
    await expect(replies.getByText("Ruwan")).toBeVisible();
    await expect(replies.getByText("Nimal Perera")).toHaveCount(0);
  });

  test("uses proper singular and plural forms", async ({ page }) => {
    await mockReplies(page, [row({ id: "1", guest_name: "Solo", party_size: 1 })]);
    await unlock(page);
    await expect(page.locator('[data-section="summary"]').getByRole("button", { name: /Attending.*1 guest\b/ })).toBeVisible();
    await expect(page.locator('[data-section="summary"]').getByText("1 reply", { exact: true })).toBeVisible();
    await expect(page.getByText("1 replies")).toHaveCount(0);
    await expect(page.getByText("1 guests")).toHaveCount(0);
    // One day of data is a short list, not a single solid bar.
    await expect(page.getByRole("heading", { name: "Replies so far" })).toBeVisible();
  });

  test("no search results offers to clear the filters", async ({ page }) => {
    await mockReplies(page, ROWS);
    await unlock(page);
    const replies = page.locator('[data-section="replies"]');
    await replies.getByRole("searchbox").fill("zzz");
    await expect(replies.getByText("No replies match")).toBeVisible();
    await replies.getByRole("button", { name: "Clear filters" }).click();
    await expect(replies.getByText("Nimal Perera")).toBeVisible();
    await expect(replies.getByRole("searchbox")).toHaveValue("");
  });

  test("Waiting asks for invitations sent, then validates the numbers", async ({ page }) => {
    await mockReplies(page, ROWS);
    await unlock(page);
    await page.getByRole("button", { name: "Add invitations sent" }).click();
    await expect(page.getByLabel("Invitations sent")).toBeFocused();
    await page.getByLabel("Invitations sent").fill("2");
    // Replies can exceed invitations; the number still waiting never goes below zero.
    await expect(page.locator('[data-section="summary"]').getByText("Everyone has replied")).toBeVisible();
    await expect(page.locator('[data-section="summary"]').getByText("-")).toHaveCount(0);
    await page.getByLabel("Invitations sent").fill("12x");
    await expect(page.getByText("Enter a whole number from 0 to 99999.")).toBeVisible();
    await page.getByLabel("Venue or catering limit (guests)").fill("5");
    await expect(page.getByText("5 of 5 places filled")).toBeVisible();
    await expect(page.getByText("Nearly full: 0 left.")).toBeVisible();
  });

  test("100 replies are paged and every row is printable", async ({ page }) => {
    const many = Array.from({ length: 120 }, (_, i) =>
      row({ id: `r${i}`, guest_name: `Guest ${i}`, submitted_at: new Date(Date.UTC(2026, 11, 1 + (i % 9), 5, i)).toISOString() }),
    );
    await mockReplies(page, many);
    await unlock(page);
    const replies = page.locator('[data-section="replies"]');
    await expect(replies.locator("li:visible")).toHaveCount(20);
    await replies.getByRole("button", { name: "Show 20 more" }).click();
    await expect(replies.locator("li:visible")).toHaveCount(40);
    await expect(replies.locator("li")).toHaveCount(120);
    await page.emulateMedia({ media: "print" });
    await expect(replies.locator("li:visible")).toHaveCount(120);
    await expect(page.getByRole("button", { name: "Refresh" })).toBeHidden();
  });

  test("layout holds from 360px to 1440px in every language", async ({ page }) => {
    await mockReplies(page, ROWS);
    await unlock(page);
    for (const lang of ["en", "si", "ta"]) {
      await page.getByLabel(/Language|භාෂාව|மொழி/).selectOption(lang);
      for (const width of [360, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
        const small = await page.evaluate(() =>
          [...document.querySelectorAll("button, a[href], select, input")]
            .filter((el) => (el as HTMLElement).offsetParent !== null && !el.closest(".sr-only"))
            .filter((el) => el.getBoundingClientRect().height < 43.5 && !el.classList.contains("sr-only"))
            .map((el) => el.outerHTML.slice(0, 80)),
        );
        expect(small, `${lang} ${width}px`).toEqual([]);
      }
    }
  });
});
