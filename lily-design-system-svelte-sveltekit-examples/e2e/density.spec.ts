import { test, expect, devices, type Page } from "@playwright/test";

// tasks.md P76-T2, P96-T34: data-target-size="enhanced" on <html> or any element gives the 44 by 44 targets of the themes'
// "Coarse pointer targets" section to everything inside it, the nearest data-target-size winning; data-density="touch"
// is its deprecated alias. data-density="high" (and its alias "compact") never goes below 44 under a coarse pointer;
// data-density="highest", the stylus level, does, and never below 24.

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

const setAttribute = (
    page: Page,
    name: "data-density" | "data-target-size",
    where: "html" | "parent",
    value: string | null,
) =>
    button(page).evaluate(
        (b, [name, where, value]) => {
            const target = where === "html" ? document.documentElement : b.parentElement!;
            if (value === null) target.removeAttribute(name);
            else target.setAttribute(name, value);
        },
        [name, where, value] as const,
    );
const setDensity = (page: Page, where: "html" | "parent", value: string | null) =>
    setAttribute(page, "data-density", where, value);
const setTargetSize = (page: Page, where: "html" | "parent", value: string | null) =>
    setAttribute(page, "data-target-size", where, value);

test("with a mouse, a button is smaller than a touch target until the page asks for enhanced targets", async ({
    page,
}) => {
    await open(page);
    expect((await size(page)).block).toBeLessThan(44);

    await setTargetSize(page, "html", "enhanced");
    expect((await size(page)).block).toBeGreaterThanOrEqual(44);
    expect((await size(page)).inline).toBeGreaterThanOrEqual(44);

    // The nearest data-target-size wins: minimum inside the enhanced page ends it there.
    await setTargetSize(page, "parent", "minimum");
    expect((await size(page)).block).toBeLessThan(44);
    expect((await size(page)).block).toBeGreaterThanOrEqual(24);

    // A density does not end a target size.
    await setTargetSize(page, "parent", null);
    await setDensity(page, "parent", "high");
    expect((await size(page)).block).toBeGreaterThanOrEqual(44);
});

test("the deprecated data-density=touch still asks for touch targets", async ({ page }) => {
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

test("high and compact never take a target below 44 under a coarse pointer; highest does, never below 24", async ({
    browser,
}) => {
    const context = await browser.newContext({ ...devices["Pixel 7"] });
    const page = await context.newPage();
    try {
        await open(page);
        expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(true);
        await setDensity(page, "html", "compact");
        expect((await size(page)).block).toBeGreaterThanOrEqual(44);
        await setDensity(page, "html", "high");
        expect((await size(page)).block).toBeGreaterThanOrEqual(44);
        await setDensity(page, "html", "highest");
        expect((await size(page)).block).toBeLessThan(44);
        expect((await size(page)).block).toBeGreaterThanOrEqual(24);
    } finally {
        await context.close();
    }
});
