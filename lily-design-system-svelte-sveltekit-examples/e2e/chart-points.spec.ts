import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// A chart stepped through on its data table (tasks.md P75-T7a, decision P75-T7 in AGENTS/components.md): the graphic is
// role="img" with nothing focusable in it; the table's rows are one tab stop, the arrows and Home and End move between
// them, and the focused row rings its point.

const active = (page: import("@playwright/test").Page) =>
    page.evaluate(() =>
        [...document.querySelectorAll(".line-chart-point")].findIndex(
            (p) => p.getAttribute("data-active") === "true",
        ),
    );

test("the table's rows are one tab stop, the keys move between them, and the point follows", async ({
    page,
}) => {
    await page.goto("/chart-points");
    await page.waitForLoadState("networkidle");
    const graphic = page.locator(".line-chart-graphic");
    await expect(graphic).toHaveAttribute("role", "img");
    expect(await graphic.locator("[tabindex], a, button").count()).toBe(0);
    const rows = page.locator(".line-chart-data-table tbody tr");
    await expect(rows.and(page.locator('[tabindex="0"]'))).toHaveCount(1);
    expect(await active(page)).toBe(-1);

    await rows.first().focus();
    await expect(rows.nth(0)).toBeFocused();
    expect(await active(page)).toBe(0);
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await expect(rows.nth(3)).toBeFocused();
    await expect(rows.nth(3)).toContainText("72");
    expect(await active(page)).toBe(3);
    await page.keyboard.press("End");
    await expect(rows.nth(6)).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(rows.nth(6)).toBeFocused();
    await page.keyboard.press("Home");
    await expect(rows.nth(0)).toBeFocused();
    await page.keyboard.press("ArrowUp");
    await expect(rows.nth(0)).toBeFocused();

    // Still one tab stop, on the row last visited; Tab leaves the table.
    await page.keyboard.press("End");
    await expect(rows.and(page.locator('[tabindex="0"]'))).toHaveText(/13 December/);
    await page.keyboard.press("Tab");
    await expect(rows.nth(6)).not.toBeFocused();
    expect(await active(page)).toBe(-1);
});

test("the chart page passes axe", async ({ page }) => {
    await page.goto("/chart-points");
    await page.waitForLoadState("networkidle");
    await page.locator(".line-chart-data-table tbody tr").first().focus();
    const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
});
