import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";

// A population indicator with a denominator to inspect (tasks.md P53-T4), ported from the SvelteKit reference, as in the React and HTML apps. Invented
// figures throughout.

test.beforeEach(async ({ page }) => {
    await page.goto("/immunization-coverage/");
    await expect(page.getByRole("button", { name: "Details for North" })).toBeEnabled();
});

const row = (page: import("@playwright/test").Page, district: string) =>
    page
        .getByRole("table", { name: /MMR dose 1 coverage by district/ })
        .getByRole("row", { name: new RegExp(`^${district}\\b`) });

test("80 of 100 shows 80%, and an estimated 125 shows 64% and names its source", async ({
    page,
}) => {
    await expect(row(page, "North")).toContainText("80%");
    const east = row(page, "East");
    await expect(east).toContainText("64%");
    await expect(east).toContainText("Estimated: census projection for 2026");
    await expect(
        page.locator(".coverage-definition div", { hasText: "Completeness" }).locator("dd"),
    ).toHaveText("5 of 6 districts reported");
});

test("zero reported, a missing report, a zero denominator and a suppressed cell are said differently", async ({
    page,
}) => {
    await expect(row(page, "South")).toContainText("0%");
    await expect(row(page, "West")).toContainText("No report received");
    await expect(row(page, "Lakes")).toContainText(
        "Not calculated: no children in the target group",
    );
    await expect(row(page, "Hills")).toContainText("Suppressed: fewer than 5 children");
    for (const [d, kind] of [
        ["South", "coverage"],
        ["West", "missing"],
        ["Lakes", "zero-denominator"],
        ["Hills", "suppressed"],
    ])
        await expect(row(page, d)).toHaveAttribute("data-kind", kind);
    // The chart's name says the same, in the same words.
    await expect(
        page.getByRole("img", { name: /Hills Suppressed: fewer than 5 children/ }),
    ).toBeVisible();
});

test("a suppressed district stays suppressed in the table, the total, the export and the drill-down", async ({
    page,
}) => {
    const hills = row(page, "Hills");
    await expect(hills.getByRole("cell").first()).toHaveText("Suppressed: fewer than 5 children");
    await expect(hills).not.toContainText(/\b[34]\b/);
    // The total counts only districts with a figure, and says which it leaves out.
    const totalRow = page.getByRole("row", { name: /Total of districts with a figure/ });
    await expect(totalRow).toContainText("160");
    await expect(totalRow).toContainText("315");
    await expect(totalRow).toContainText("Leaves out West, Lakes, Hills");
    // The export.
    const [download] = await Promise.all([
        page.waitForEvent("download"),
        page.getByRole("button", { name: "Download the table as CSV" }).click(),
    ]);
    const csv = readFileSync(await download.path(), "utf-8");
    expect(csv).toContain("Hills,suppressed,,,,");
    expect(csv).toContain("East,reported,80,125,census projection for 2026,64%");
    // The drill-down, even for a role that can see names.
    await page.getByLabel("Viewing as").selectOption("north");
    await page.getByRole("button", { name: "Details for Hills" }).press("Enter");
    const detail = page.getByRole("region", { name: "Hills" });
    await expect(detail.getByRole("heading", { name: "Hills" })).toBeFocused();
    await expect(detail).toContainText("Suppressed: fewer than 5 children");
    await expect(detail).toContainText("Not shown: the figures for this district are suppressed.");
    await expect(detail).not.toContainText(/\b[34]\b/);
});

test("the follow-up list is shown only to a role allowed to see that district", async ({
    page,
}) => {
    await page.getByRole("button", { name: "Details for North" }).click();
    const detail = page.getByRole("region", { name: "North" });
    await expect(detail).toContainText("Your role cannot see named follow-up lists for North.");
    await expect(detail.locator(".coverage-follow-up")).toHaveCount(0);
    await page.getByLabel("Viewing as").selectOption("north");
    await expect(detail.locator(".coverage-follow-up li")).toHaveCount(2);
    await page.getByRole("button", { name: "Details for East" }).click();
    await expect(page.getByRole("region", { name: "East" })).toContainText(
        "Your role cannot see named follow-up lists for East.",
    );
    await expect(page.getByRole("region", { name: "East" })).toContainText(
        "estimate from the census projection for 2026",
    );
});

test("passes axe, and does not scroll sideways at 320px", async ({ page }) => {
    // A button that has just been enabled fades to its colour, and axe would measure it half way.
    await page.waitForFunction(() =>
        document.getAnimations().every((a) => a.playState !== "running"),
    );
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
