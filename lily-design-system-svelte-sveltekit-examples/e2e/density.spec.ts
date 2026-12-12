import { test, expect, devices, type Page } from "@playwright/test";

// tasks.md P76-T2: data-density="touch" on <html> or any element gives the 44 by 44 targets of the themes' "Coarse pointer
// targets" section to everything inside it, the nearest data-density winning, and "compact" never goes below 44 under a
// coarse pointer.

const button = (page: Page) => page.locator("main button.button").first();
const size = (page: Page) =>
    button(page).evaluate((b) => {
        const box = b.getBoundingClientRect();
        return { inline: box.width, block: box.height };
    });

async function open(page: Page) {
    await page.goto("/components/button");
    await page.waitForLoadState("networkidle");
    await expect(button(page)).toBeVisible();
}

const setDensity = (page: Page, where: "html" | "parent", value: string | null) =>
    button(page).evaluate(
        (b, [where, value]) => {
            const target = where === "html" ? document.documentElement : b.parentElement!;
            if (value === null) target.removeAttribute("data-density");
            else target.setAttribute("data-density", value);
        },
        [where, value] as const,
    );

test("with a mouse, a button is smaller than a touch target until the page asks for touch", async ({
    page,
}) => {
    await open(page);
    expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(false);
    expect((await size(page)).block).toBeLessThan(44);

    await setDensity(page, "html", "touch");
    expect((await size(page)).block).toBeGreaterThanOrEqual(44);
    expect((await size(page)).inline).toBeGreaterThanOrEqual(44);

    // The nearest data-density wins: compact inside the touch page ends it there.
    await setDensity(page, "parent", "compact");
    expect((await size(page)).block).toBeLessThan(44);

    // And touch inside a compact page starts it again.
    await setDensity(page, "html", "compact");
    await setDensity(page, "parent", "touch");
    expect((await size(page)).block).toBeGreaterThanOrEqual(44);
});

test("compact never takes a target below 44 under a coarse pointer", async ({ browser }) => {
    const context = await browser.newContext({ ...devices["Pixel 7"] });
    const page = await context.newPage();
    try {
        await open(page);
        expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(true);
        await setDensity(page, "html", "compact");
        expect((await size(page)).block).toBeGreaterThanOrEqual(44);
    } finally {
        await context.close();
    }
});
