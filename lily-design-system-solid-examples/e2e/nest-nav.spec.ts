import { test, expect } from "@playwright/test";

// Nest navigation in a modal drawer (tasks.md P66-T1): only the level shown can be seen and reached, focus follows the
// level, the way back returns to the button used, and Escape closes the drawer from any depth.

test("levels open and close with the keyboard inside a drawer", async ({ page }) => {
    await page.goto("/nest-nav");
    const opener = page.getByRole("button", { name: "All services" });
    await opener.click();
    const drawer = page.getByRole("dialog", { name: "All services" });
    const nav = drawer.getByRole("navigation", { name: "Services" });
    const appointments = nav.getByRole("button", { name: "Appointments", exact: true });
    await expect(appointments).toHaveAttribute("aria-expanded", "false");
    await expect(nav.getByRole("link")).toHaveText(["Urgent care"]);
    // Solid Router marks same-page links current unless the page says otherwise: none of these is the page.
    await expect(nav.locator('[aria-current="page"]')).toHaveCount(0);

    await appointments.focus();
    await page.keyboard.press("Enter");
    await expect(nav.getByRole("button", { name: "Back to all services" })).toBeFocused();
    await expect(nav.getByRole("link")).toHaveText(["All appointments"]);
    await expect(nav).toHaveAttribute("data-depth", "1");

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
    await expect(drawer).toHaveCount(0);
    await expect(opener).toBeFocused();

    // The path is the page's, so the drawer reopens where it was.
    await opener.click();
    await expect(nav.getByRole("link")).toHaveText(["All appointments"]);
});
