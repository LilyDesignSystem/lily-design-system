import { test, expect, type Page } from "@playwright/test";

// The button overflow recipe (docs/patterns/button-overflow, tasks.md P92-T2): nothing clipped or scrolled sideways at
// 320px, every action reachable by its name and in order, and focus kept in the bar when a focused button moves.

const actions = [
    "Save draft",
    "Send for review",
    "Duplicate",
    "Export as PDF",
    "Move to archive",
    "Delete",
];

const toolbar = (page: Page) => page.getByRole("toolbar", { name: "Document actions" });
const more = (page: Page) => page.getByRole("button", { name: "More actions" });

/**
 * Small button text, so every action fits the bar at 1280px whatever the system's fonts. The page caps the bar's width, and
 * with Linux's wider fonts the six actions at the theme's size do not fit in it, so "More actions" rightly stays.
 */
const smallText = (page: Page) =>
    page.addStyleTag({ content: ".button-overflow button { font-size: 0.75rem !important; }" });

/** The names in the bar, then the names in the menu, in order. */
async function names(page: Page) {
    const bar = await toolbar(page).locator(":scope > .tool-bar-button").allTextContents();
    const menu = await toolbar(page).locator(".menu-item").allTextContents();
    return [...bar, ...menu].map((name) => name.trim());
}

for (const width of [320, 640, 1280]) {
    test(`at ${width}px every action is there once, in order, and none is clipped`, async ({
        page,
    }) => {
        await page.setViewportSize({ width, height: 700 });
        await page.goto("/button-overflow");
        await page.waitForLoadState("networkidle");
        await expect.poll(() => names(page)).toEqual(actions);
        for (const button of await toolbar(page)
            .locator(":scope > button, .dropdown-menu-trigger")
            .all()) {
            const box = (await button.boundingBox())!;
            expect(box.x).toBeGreaterThanOrEqual(0);
            expect(box.x + box.width).toBeLessThanOrEqual(width);
        }
        expect(
            await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth),
        ).toBe(false);
        // One line: every button that is shown is centred at the same height.
        const centres = await toolbar(page)
            .locator(":scope > button, .dropdown-menu-trigger")
            .evaluateAll((els) =>
                els.map((el) => {
                    const box = el.getBoundingClientRect();
                    return box.top + box.height / 2;
                }),
            );
        expect(Math.max(...centres) - Math.min(...centres)).toBeLessThan(4);
    });
}

test("the menu appears only when something does not fit, and its items act", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto("/button-overflow");
    await page.waitForLoadState("networkidle");
    await smallText(page);
    await more(page).click();
    await page.getByRole("menuitem", { name: "Delete" }).click();
    await expect(page.getByRole("status")).toHaveText("You chose: Delete");
    await page.setViewportSize({ width: 1280, height: 700 });
    await expect(more(page)).toHaveCount(0);
    await expect(toolbar(page).locator(":scope > .tool-bar-button")).toHaveCount(actions.length);
});

test("arrow keys reach More, and a focused button that moves leaves focus on it", async ({
    page,
}) => {
    await page.setViewportSize({ width: 1280, height: 700 });
    await page.goto("/button-overflow");
    await page.waitForLoadState("networkidle");
    await smallText(page);
    await toolbar(page).getByRole("button", { name: "Save draft" }).focus();
    await page.keyboard.press("End");
    await expect(toolbar(page).getByRole("button", { name: "Delete" })).toBeFocused();
    await page.setViewportSize({ width: 320, height: 700 });
    await expect(more(page)).toBeFocused();
    await page.keyboard.press("Home");
    await expect(toolbar(page).getByRole("button", { name: "Save draft" })).toBeFocused();
    await page.keyboard.press("End");
    await expect(more(page)).toBeFocused();
});
