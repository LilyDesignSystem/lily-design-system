import { test, expect, devices, type Page } from "@playwright/test";

// tasks.md P76-T3: the themes style :hover only inside @media (hover: hover). On a touch screen a tapped control keeps
// :hover until the next tap elsewhere, so an unguarded hover colour sticks and reads as a state. A mouse still gets it.

const button = (page: Page) => page.locator("main button.button").first();
const background = (page: Page) =>
    button(page).evaluate((b) => getComputedStyle(b).backgroundColor);

async function open(page: Page) {
    await page.goto("/components/button");
    await page.waitForLoadState("networkidle");
    await expect(button(page)).toBeVisible();
}

test("a mouse pointer still gets the hover style", async ({ page }) => {
    await open(page);
    expect(await page.evaluate(() => matchMedia("(hover: hover)").matches)).toBe(true);
    const resting = await background(page);
    await button(page).hover();
    await expect.poll(() => background(page)).not.toBe(resting);
});

test("a tap leaves no hover style behind", async ({ browser }) => {
    const context = await browser.newContext({ ...devices["Pixel 7"] });
    const page = await context.newPage();
    try {
        await open(page);
        expect(await page.evaluate(() => matchMedia("(hover: hover)").matches)).toBe(false);
        const resting = await background(page);
        await button(page).tap();
        // The tapped button matches :hover now; the guarded rule must not apply.
        expect(await button(page).evaluate((b) => b.matches(":hover"))).toBe(true);
        expect(await background(page)).toBe(resting);
    } finally {
        await context.close();
    }
});
