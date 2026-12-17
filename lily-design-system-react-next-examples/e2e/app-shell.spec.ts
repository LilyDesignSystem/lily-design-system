import { test, expect, type Page } from "@playwright/test";

// Ported from the SvelteKit examples app's e2e/app-shell.spec.ts (tasks.md P96-T42); the assertions are the same.
// An app shell (tasks.md P96-T14, the Roadmaps tracker's "Layouts for administration screens"): a skip link first,
// one banner, a labelled navigation landmark, main, a complementary Sidebar and one contentinfo; the app supplies the
// saved navigation width and fold and the measured header and footer sizes; focus is kept across the
// desktop-to-drawer change.

const WIDTH_KEY = "lily-example-app-shell-navigation-width";
const FOLDED_KEY = "lily-example-app-shell-navigation-folded";

async function open(page: Page) {
    await page.goto("/app-shell");
    await page.waitForLoadState("networkidle");
}

const rootVar = (page: Page, name: string) =>
    page.evaluate((n) => document.documentElement.style.getPropertyValue(n), name);

test("the skip link is the first Tab stop and moves focus to main; the landmarks are there once", async ({
    page,
    browserName,
}) => {
    await open(page);
    // WebKit follows the macOS default: Tab skips buttons and links unless "Press Tab to highlight each item" is on, and
    // Option+Tab reaches them.
    await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
    const skip = page.getByRole("link", { name: "Skip to main content" });
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("main")).toBeFocused();
    await expect(page.getByRole("banner")).toHaveCount(1);
    await expect(page.getByRole("contentinfo")).toHaveCount(1);
    await expect(page.getByRole("navigation", { name: "Roadmaps" })).toHaveCount(1);
    await expect(page.getByRole("complementary", { name: "Layout preferences" })).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
});

test("the navigation column takes the width the app saved, and the fold it saved", async ({
    page,
}) => {
    await page.addInitScript((key) => localStorage.setItem(key, "320"), WIDTH_KEY);
    await open(page);
    const column = page.locator(".app-shell-navigation");
    await expect.poll(async () => (await column.boundingBox())?.width).toBe(320);
    // Changing it is kept for the next visit.
    const slider = page.getByRole("slider", { name: "Navigation width, in pixels" });
    await slider.fill("240");
    await expect.poll(async () => (await column.boundingBox())?.width).toBe(240);
    expect(await page.evaluate((key) => localStorage.getItem(key), WIDTH_KEY)).toBe("240");

    await page.evaluate((key) => localStorage.setItem(key, "true"), FOLDED_KEY);
    await page.reload();
    await page.waitForLoadState("networkidle");
    const fold = page.getByRole("button", { name: "Navigation panel" });
    await expect(fold).toHaveAttribute("aria-expanded", "false");
    await expect(page.getByRole("navigation", { name: "Roadmaps" })).toHaveCount(0);
    await fold.click();
    await expect(page.getByRole("navigation", { name: "Roadmaps" })).toBeVisible();
    expect(await page.evaluate((key) => localStorage.getItem(key), FOLDED_KEY)).toBe("false");
});

test("the measured header and footer sizes become the root's fixed-bar sizes, and 0 on a short screen", async ({
    page,
}) => {
    await open(page);
    const header = await page.getByRole("banner").evaluate((el: HTMLElement) => el.offsetHeight);
    const footer = await page
        .locator(".sticky-footer")
        .evaluate((el: HTMLElement) => el.offsetHeight);
    expect(header).toBeGreaterThan(0);
    expect(footer).toBeGreaterThan(0);
    await expect.poll(() => rootVar(page, "--lily-fixed-bar-block-start")).toBe(`${header}px`);
    await expect.poll(() => rootVar(page, "--lily-fixed-bar-block-end")).toBe(`${footer}px`);
    await page.setViewportSize({ width: 1280, height: 400 });
    await expect.poll(() => rootVar(page, "--lily-fixed-bar-block-start")).toBe("0px");
    await expect.poll(() => rootVar(page, "--lily-fixed-bar-block-end")).toBe("0px");
});

test("focus is kept across the desktop-to-drawer change, both ways", async ({ page }) => {
    await open(page);
    const navigation = page.getByRole("navigation", { name: "Roadmaps" });
    await navigation.getByRole("link", { name: "People" }).focus();
    // Narrow: the column goes, and focus moves to the menu button that now opens the navigation.
    await page.setViewportSize({ width: 800, height: 720 });
    const menu = page.getByRole("button", { name: "Menu" });
    await expect(menu).toBeFocused();
    await expect(navigation).toHaveCount(0);
    // The drawer holds the same navigation; Escape closes it and focus returns to the menu button.
    await menu.click();
    const drawer = page.getByRole("dialog", { name: "Roadmaps" });
    await expect(drawer).toBeVisible();
    await expect(menu).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(drawer).toHaveCount(0);
    await expect(menu).toBeFocused();
    // Wide again with the drawer open: it closes and focus moves to the same link in the column.
    await menu.click();
    await drawer.getByRole("link", { name: "Notes" }).focus();
    await page.setViewportSize({ width: 1280, height: 720 });
    await expect(drawer).toHaveCount(0);
    await expect(navigation.getByRole("link", { name: "Notes" })).toBeFocused();
});
