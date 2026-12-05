import { test, expect, type Page } from "@playwright/test";

// Drill navigation in a modal drawer (tasks.md P66-T3): only the level shown can be seen and reached, focus follows the
// level, the way back returns to the button used, Escape closes the drawer from any depth, and the theme slides it.

async function openDrawer(page: Page) {
    await page.goto("/drill-nav.html");
    await page.waitForLoadState("networkidle");
    const opener = page.getByRole("button", { name: "All services" });
    await opener.click();
    const drawer = page.getByRole("dialog", { name: "All services" });
    return { opener, drawer, nav: drawer.getByRole("navigation", { name: "Services" }) };
}

test("levels open and close with the keyboard inside a drawer", async ({ page }) => {
    const { opener, drawer, nav } = await openDrawer(page);
    const appointments = nav.getByRole("button", { name: "Appointments", exact: true });
    await expect(appointments).toHaveAttribute("aria-expanded", "false");
    await expect(nav.getByRole("link")).toHaveText(["Urgent care"]);

    await appointments.focus();
    await page.keyboard.press("Enter");
    await expect(nav.getByRole("button", { name: "Back to all services" })).toBeFocused();
    await expect(nav.getByRole("link")).toHaveText(["All appointments"]);

    await page.keyboard.press("Tab");
    await expect(nav.getByRole("link", { name: "All appointments" })).toBeFocused();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Space");
    await expect(nav.getByRole("link")).toHaveText(["Physiotherapy", "Dietetics"]);
    await expect(nav.getByRole("button", { name: "Back to appointments" })).toBeFocused();

    await page.keyboard.press("Enter");
    await expect(nav.getByRole("button", { name: "Clinics" })).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Enter");
    await expect(appointments).toBeFocused();
    await expect(nav.getByRole("link")).toHaveText(["Urgent care"]);

    await page.keyboard.press("Enter");
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(opener).toBeFocused();

    // The path is the page's, so the drawer reopens where it was.
    await opener.click();
    await expect(nav.getByRole("link")).toHaveText(["All appointments"]);
});

test("the theme draws the rows and slides a new level in", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const { nav } = await openDrawer(page);
    await expect(nav.locator(".drill-list").first()).toHaveCSS("list-style-type", "none");
    await expect(nav.getByRole("link", { name: "Urgent care" })).not.toHaveCSS(
        "color",
        "rgb(0, 0, 238)",
    );
    await nav.getByRole("button", { name: "Appointments", exact: true }).click();
    await expect(nav.locator(".drill-list[data-current]")).toHaveCSS(
        "animation-name",
        "lily-drill-forward",
    );
});
