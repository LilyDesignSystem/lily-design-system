import { test, expect } from "@playwright/test";

// Safari does not focus a button it is clicked on, so a dialog opened by a click has to find its opener from the click
// itself (tasks.md P85-T38). WebKit is the engine that shows it.

for (const opener of ["Change in a dialog", "Change in a drawer"]) {
    test(`after a click, Escape returns focus to "${opener}"`, async ({ page }) => {
        await page.goto("/popups-in-a-modal");
        await page.waitForLoadState("networkidle");
        const button = page.getByRole("button", { name: opener });
        await button.click();
        const modal = page.locator("dialog[open]");
        await expect(modal).toHaveCount(1);
        await page.keyboard.press("Escape");
        await expect(modal).toHaveCount(0);
        await expect(button).toBeFocused();
    });
}
