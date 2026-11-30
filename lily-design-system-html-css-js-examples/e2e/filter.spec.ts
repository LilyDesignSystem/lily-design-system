import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// The filter builder mounted and styled (tasks.md P48-T12): the summary, remove all and its undo, by keyboard, with
// focus where the component puts it, and no axe violation, no horizontal scroll at 320px and visible controls under
// forced colours.

async function ready(page: Page) {
    await page.goto("/filter.html");
    await expect(page.locator(".filter-summary")).toHaveText("Conditions: 3");
}

const status = (page: Page) => page.locator(".filter-status");

test("the summary counts every condition, nested ones too", async ({ page }) => {
    await ready(page);
    await expect(page.locator(".filter-rule")).toHaveCount(3);
    await expect(page.locator(".filter-group .filter-group")).toHaveCount(1);
});

test("remove all by keyboard empties the filter, announces it and moves focus to Add condition", async ({
    page,
}) => {
    await ready(page);
    await page.getByRole("button", { name: "Remove all conditions" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".filter-summary")).toHaveText("Conditions: 0");
    await expect(status(page)).toHaveText("All conditions removed");
    await expect(page.getByRole("button", { name: "Add condition" })).toBeFocused();
    await expect(page.locator(".filter-output-text")).toHaveText("");
});

test("undo by keyboard puts every condition back and returns focus to Remove all", async ({
    page,
}) => {
    await ready(page);
    const sqlBefore = await page.locator(".filter-output-text").textContent();
    await page.getByRole("button", { name: "Remove all conditions" }).focus();
    await page.keyboard.press("Enter");
    // Shift+Tab from Add condition reaches Undo, which sits where Remove all was: the keyboard path a person takes.
    const undo = page.getByRole("button", { name: "Undo" });
    for (let i = 0; i < 6 && !(await undo.evaluate((el) => el === document.activeElement)); i++)
        await page.keyboard.press("Shift+Tab");
    await expect(undo).toBeFocused();
    await page.keyboard.press("Space");
    await expect(page.locator(".filter-summary")).toHaveText("Conditions: 3");
    await expect(status(page)).toHaveText("Conditions restored");
    await expect(page.getByRole("button", { name: "Remove all conditions" })).toBeFocused();
    await expect(page.locator(".filter-output-text")).toHaveText(sqlBefore ?? "");
});

test("an edit after remove all takes Undo away", async ({ page }) => {
    await ready(page);
    await page.getByRole("button", { name: "Remove all conditions" }).click();
    await expect(page.getByRole("button", { name: "Undo" })).toBeVisible();
    await page.getByRole("button", { name: "Add condition" }).click();
    await expect(page.getByRole("button", { name: "Undo" })).toHaveCount(0);
});

test("no axe violations, before and after remove all", async ({ page }) => {
    await ready(page);
    const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
    expect((await new AxeBuilder({ page }).withTags(tags).analyze()).violations).toEqual([]);
    await page.getByRole("button", { name: "Remove all conditions" }).click();
    expect((await new AxeBuilder({ page }).withTags(tags).analyze()).violations).toEqual([]);
});

test("at 320px the builder wraps and the page does not scroll sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await ready(page);
    const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    const wide = await page.$$eval(
        ".filter-rule, .filter-group",
        (els) =>
            els.filter(
                (el) => el.getBoundingClientRect().right > document.documentElement.clientWidth + 1,
            ).length,
    );
    expect(wide).toBe(0);
});

test.describe("forced colours", () => {
    test.use({ forcedColors: "active" });

    test("every group keeps a visible border, and focus a visible ring", async ({ page }) => {
        await ready(page);
        const borders = await page.$$eval(".filter-group", (els) =>
            els.map((el) => getComputedStyle(el).borderInlineStartStyle),
        );
        expect(borders.every((b) => b === "solid")).toBe(true);
        await page.getByRole("button", { name: "Remove all conditions" }).focus();
        await page.keyboard.press("Shift+Tab");
        await page.keyboard.press("Tab");
        const outline = await page.evaluate(
            () => getComputedStyle(document.activeElement!).outlineStyle,
        );
        expect(outline).not.toBe("none");
    });
});
