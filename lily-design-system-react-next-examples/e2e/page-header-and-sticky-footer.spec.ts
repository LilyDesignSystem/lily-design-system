import { test, expect, type Page } from "@playwright/test";

// Ported from the SvelteKit examples app's e2e/page-header-and-sticky-footer.spec.ts (tasks.md P96-T42); the assertions are the same.
// A page header and a sticky footer (tasks.md P96-T13, the Roadmaps tracker's "Layouts for administration screens"):
// PageHeader keeps one heading and one tab stop per action at every width, stacking its actions when narrow;
// StickyFooter collapses when empty, scrolls its notices when they grow, returns to the page flow on a short screen,
// and the page's --lily-fixed-bar-block-end keeps the last field clear of it (WCAG 2.2 SC 2.4.11).

async function open(page: Page) {
    await page.goto("/page-header-and-sticky-footer");
    await page.waitForLoadState("networkidle");
}

const footer = (page: Page) => page.locator(".sticky-footer");
const rootBarEnd = (page: Page) =>
    page.evaluate(() =>
        document.documentElement.style.getPropertyValue("--lily-fixed-bar-block-end"),
    );

for (const width of [320, 1280]) {
    test(`at ${width}px the header has one heading and one tab stop per action, in source order`, async ({
        page,
        browserName,
    }) => {
        await page.setViewportSize({ width, height: 720 });
        await open(page);
        const header = page.locator(".page-header");
        await expect(header.getByRole("heading", { level: 1 })).toHaveCount(1);
        const names = await header
            .getByRole("button")
            .evaluateAll((buttons) => buttons.map((b) => b.textContent?.trim()));
        expect(names).toEqual(["Publish", "Preview", "Share", "Archive"]);
        // Tab reaches each action once, in that order. WebKit follows the macOS default: Tab skips buttons unless
        // "Press Tab to highlight each item" is on, and Option+Tab reaches them.
        await header.getByRole("button", { name: "Publish" }).focus();
        for (const name of ["Preview", "Share", "Archive"]) {
            await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
            await expect(header.getByRole("button", { name })).toBeFocused();
        }
        const direction = await header
            .locator(".header-secondary")
            .evaluate((el) => getComputedStyle(el).flexDirection);
        // Narrow, the secondary actions stack; wide, they sit in a row and wrap.
        expect(direction).toBe(width === 320 ? "column" : "row");
        const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);
    });
}

test("the footer is pinned on a tall screen and reports its size to the page", async ({ page }) => {
    await open(page);
    await expect(footer(page)).toHaveAttribute("data-pinned", "true");
    const height = await footer(page).evaluate((el) => (el as HTMLElement).offsetHeight);
    expect(height).toBeGreaterThan(0);
    await expect.poll(() => rootBarEnd(page)).toBe(`${height}px`);
});

test("an empty footer collapses and measures 0", async ({ page }) => {
    await open(page);
    await page.getByRole("button", { name: "Clear the notices" }).click();
    await expect(footer(page)).toBeVisible();
    await page.getByRole("checkbox", { name: "Show the save actions" }).uncheck();
    await expect(footer(page)).toBeHidden();
    expect(await footer(page).evaluate((el) => (el as HTMLElement).offsetHeight)).toBe(0);
    await expect.poll(() => rootBarEnd(page)).toBe("0px");
    // It comes back with its actions.
    await page.getByRole("checkbox", { name: "Show the save actions" }).check();
    await expect(footer(page).getByRole("button", { name: "Save changes" })).toBeVisible();
});

test("growing notices scroll inside the footer while its actions stay in view", async ({
    page,
}) => {
    await open(page);
    const notices = footer(page).locator(".footer-notices");
    await expect(notices).not.toHaveAttribute("tabindex", "0");
    for (let i = 0; i < 12; i++) await page.getByRole("button", { name: "Add a notice" }).click();
    const viewport = page.viewportSize()!;
    const box = (await footer(page).boundingBox())!;
    expect(box.height).toBeLessThanOrEqual(viewport.height / 2 + 1);
    expect(box.y + box.height).toBeCloseTo(viewport.height, 0);
    // The notices scroll, as a named region a keyboard can reach.
    const region = page.getByRole("region", { name: "Notices" });
    await expect(region).toHaveAttribute("tabindex", "0");
    expect(await region.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
    await expect(footer(page).getByRole("button", { name: "Save changes" })).toBeInViewport();
    await expect.poll(() => rootBarEnd(page)).toBe(`${Math.round(box.height)}px`);
});

test("on a short screen the footer returns to the page flow", async ({ page }) => {
    await open(page);
    await expect(footer(page)).toHaveAttribute("data-pinned", "true");
    await page.setViewportSize({ width: 1280, height: 400 });
    await expect(footer(page)).not.toHaveAttribute("data-pinned");
    expect(await footer(page).evaluate((el) => getComputedStyle(el).position)).toBe("static");
    await expect.poll(() => rootBarEnd(page)).toBe("0px");
    // And it pins again when the screen is tall.
    await page.setViewportSize({ width: 1280, height: 720 });
    await expect(footer(page)).toHaveAttribute("data-pinned", "true");
});

test("the last field stays visible above the footer when it takes focus (WCAG 2.4.11)", async ({
    page,
    browserName,
}) => {
    await open(page);
    // A taller footer: three notices and the actions.
    for (let i = 0; i < 2; i++) await page.getByRole("button", { name: "Add a notice" }).click();
    const last = page.getByRole("textbox", { name: "Notes for the team" });
    const before = page.getByRole("textbox", { name: "Budget code" });
    await expect(footer(page)).toHaveAttribute("data-pinned", "true");
    // Put the last field wholly under the footer, focus the field before it without scrolling, then Tab.
    await before.evaluate((el: HTMLElement) => el.focus({ preventScroll: true }));
    await last.evaluate((el) => {
        const bottom = el.getBoundingClientRect().bottom;
        window.scrollBy(0, bottom - (window.innerHeight - 8));
    });
    const footerTop = (await footer(page).boundingBox())!.y;
    expect((await last.boundingBox())!.y).toBeGreaterThan(footerTop);
    await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
    await expect(last).toBeFocused();
    const box = (await last.boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual((await footer(page).boundingBox())!.y + 0.5);
});
