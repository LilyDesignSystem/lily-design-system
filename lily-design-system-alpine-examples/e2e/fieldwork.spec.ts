import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// A fieldworker's queue and a district population report (tasks.md P54-T5), ported from the SvelteKit reference, as in the React and HTML apps. Invented
// throughout.

test.beforeEach(async ({ page }) => {
    await page.goto("/fieldwork/");
    await expect(page.getByRole("heading", { name: "District report" })).toBeVisible();
});

const report = (page: import("@playwright/test").Page) =>
    page.getByRole("table", { name: /Households with a bed net, by district/ });

test("each interview's state is in words with a time", async ({ page }) => {
    const queue = page.getByRole("table", { name: "Interviews on this device" });
    await expect(queue.locator('tr[data-state="finalized"]')).toHaveCount(10);
    await expect(queue.locator('tr[data-state="draft"]')).toContainText("Draft, not finished");
    await expect(queue.locator('tr[data-state="returned"]')).toContainText(
        "Returned for correction: Age of the youngest child is missing",
    );
    await expect(queue.locator('tr[data-state="received"]')).toContainText(
        "Received by the district office",
    );
    for (const row of await queue.locator("tbody tr").all())
        await expect(row.locator("time")).toHaveAttribute("datetime", /Z$/);
});

test("80 of 100 is 80%, and ten interviews finalized offline leave it unchanged", async ({
    page,
}) => {
    await expect(page.locator('.fieldwork-queue tr[data-state="finalized"]')).toHaveCount(10);
    const north = report(page).getByRole("row", { name: /^North/ });
    await expect(north).toContainText("80");
    await expect(north).toContainText("100");
    await expect(north).toContainText("80%");
    await expect(page.locator(".fieldwork-definition")).toContainText(
        "interviews finalized since then are not counted",
    );
});

test("a revised denominator of 125 gives 64% and shows its revision date", async ({ page }) => {
    await page.getByLabel("Apply North's census revision (125 households)").check();
    const north = report(page).getByRole("row", { name: /^North/ });
    await expect(north).toContainText("125");
    await expect(north).toContainText("Revised 20 November 2026");
    await expect(north).toContainText("64%");
    await expect(page.getByRole("status")).toHaveText("North: 64%");
});

test("unavailable stays apart from zero", async ({ page }) => {
    await expect(report(page).getByRole("row", { name: /^East/ })).toContainText("0%");
    await expect(report(page).getByRole("row", { name: /^East/ })).toHaveAttribute(
        "data-kind",
        "coverage",
    );
    const south = report(page).getByRole("row", { name: /^South/ });
    await expect(south).toHaveAttribute("data-kind", "missing");
    await expect(south).toContainText("Unavailable: no report received");
    await expect(south).not.toContainText("0%");
});

test("passes axe, and does not scroll sideways at 320px", async ({ page }) => {
    const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target[0]).join(", ")}`)).toEqual(
        [],
    );
    await page.setViewportSize({ width: 320, height: 900 });
    expect(
        await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0);
});
