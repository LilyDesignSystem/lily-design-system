import { expect, test } from "@playwright/test";

// A live waiting list (tasks.md P100-T4): updates never move a row until the person asks, can be paused (WCAG 2.2.2), are
// said in words and summed up once.
test.beforeEach(async ({ page }) => {
    await page.clock.install();
    await page.goto("/?live");
    await expect(page.locator(".data-table-body tr")).toHaveCount(3);
});

const names = (page: import("@playwright/test").Page) =>
    page.locator(".data-table-body tr > :first-child").allTextContents();
const trimmed = async (page: import("@playwright/test").Page) =>
    (await names(page)).map((name) => name.trim());

test("an update changes values in place, says so in words, and counts what waits", async ({
    page,
}) => {
    await page.clock.runFor(5000);
    expect(await trimmed(page)).toEqual(["Alys Morgan", "Bilal Khan", "Chidi Obi"]);
    const chidi = page.locator(".data-table-body tr").nth(2);
    await expect(chidi).toContainText("130");
    await expect(chidi).toContainText("Wait corrected from 30 minutes");
    await expect(page.locator("#place")).toHaveText("Put changed rows in order (2)");
    await expect(page.locator("#said")).toHaveText("Arrived: 1. Updated: 1. Left: 0.");
});

test("placing the rows sorts them, and holds the new order", async ({ page }) => {
    await page.clock.runFor(5000);
    await page.locator("#place").focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#place")).toHaveText("Put changed rows in order (0)");
    await expect(page.locator("#place")).toBeFocused();
    expect(await trimmed(page)).toEqual(["Chidi Obi", "Dana Levi", "Alys Morgan", "Bilal Khan"]);
    // The second update removes a patient, who leaves at once, and moves nobody.
    await page.clock.runFor(5000);
    expect(await trimmed(page)).toEqual(["Chidi Obi", "Dana Levi", "Alys Morgan"]);
});

test("the focused cell stays on its record when the rows are placed", async ({ page }) => {
    const chidi = page
        .locator(".data-table-body tr", { hasText: "Chidi Obi" })
        .locator(":first-child")
        .first();
    await page.clock.runFor(5000);
    await chidi.focus();
    await page.locator("#place").evaluate((button: HTMLButtonElement) => button.click());
    await expect(page.locator(".data-table-body tr").first()).toContainText("Chidi Obi");
    await expect(chidi).toBeFocused();
});

test("while paused nothing changes; resuming applies what waited, with one summary", async ({
    page,
}) => {
    await page.locator("#pause").click();
    await page.clock.runFor(10000);
    await expect(page.locator(".data-table-body")).not.toContainText("130");
    await expect(page.locator("#said")).toHaveText("");
    await expect(page.locator("#paused")).toHaveText("Paused. Updates waiting: 2");
    await page.getByRole("button", { name: "Resume updates" }).click();
    await expect(page.locator("#said")).toHaveText("Arrived: 1. Updated: 2. Left: 1.");
    expect(await trimmed(page)).toEqual(["Alys Morgan", "Chidi Obi"]);
});

test("one live region speaks for the updates", async ({ page }) => {
    await page.evaluate(() => {
        const heard: string[] = [];
        (window as unknown as { heard: string[] }).heard = heard;
        for (const region of document.querySelectorAll("[role=status], [role=alert], [aria-live]"))
            new MutationObserver(() => heard.push(region.textContent!.trim())).observe(region, {
                childList: true,
                characterData: true,
                subtree: true,
            });
    });
    await page.clock.runFor(10000);
    expect(await page.evaluate(() => (window as unknown as { heard: string[] }).heard)).toEqual([
        "Arrived: 1. Updated: 1. Left: 0.",
        "Arrived: 0. Updated: 1. Left: 1.",
    ]);
});
