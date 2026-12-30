import { test, expect } from "@playwright/test";

// AppShell's built-in top bar: one banner holding the brand and the end controls; on a narrow screen a named menu
// button opens the navigation drawer and takes focus back; on a wide one the column replaces it.

test("narrow: the menu button, then the brand, then the controls; the drawer returns focus", async ({
    page,
}) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/app-shell-top-bar");
    await page.waitForLoadState("networkidle");

    const banner = page.getByRole("banner");
    await expect(banner).toHaveCount(1);
    const menu = banner.getByRole("button", { name: "Menu" });
    const brand = banner.getByRole("link", { name: "Roadmaps" });
    const help = banner.getByRole("button", { name: "Help" });
    const left = async (part: typeof menu) => (await part.boundingBox())!.x;
    expect(await left(menu)).toBeLessThan(await left(brand));
    expect(await left(brand)).toBeLessThan(await left(help));

    await menu.press("Enter");
    const drawer = page.getByRole("dialog", { name: "Roadmaps" });
    await expect(drawer.getByRole("navigation", { name: "Roadmaps" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(menu).toBeFocused();
});

test("wide: a navigation column and no menu button", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/app-shell-top-bar");
    await page.waitForLoadState("networkidle");
    await expect(page.getByRole("button", { name: "Menu" })).toHaveCount(0);
    await expect(page.getByRole("navigation", { name: "Roadmaps" })).toBeVisible();
});
