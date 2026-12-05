import { test, expect } from "@playwright/test";

// WCAG 1.4.13 (tasks.md P65-T19): Escape dismisses the tooltip while focus or the pointer is still on its trigger, and the
// next visit shows it again.
test("Escape dismisses the delete tooltip, and a later visit shows it again", async ({ page }) => {
    await page.goto("/dialog-flow.html");
    await page.waitForLoadState("networkidle");
    const opener = page.getByRole("button", { name: "Delete Account" });
    const tip = page.locator("#delete-tooltip");
    await expect(opener).toHaveAccessibleDescription("Opens a confirmation dialog");
    await expect(tip).toBeHidden();

    await opener.focus();
    await expect(tip).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(tip).toBeHidden();
    await expect(opener).toBeFocused();
    await opener.blur();
    await opener.focus();
    await expect(tip).toBeVisible();
    await opener.blur();
    await expect(tip).toBeHidden();

    // The pointer alone, with focus elsewhere.
    await opener.hover();
    await expect(tip).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(tip).toBeHidden();
    await page.mouse.move(0, 0);
    await opener.hover();
    await expect(tip).toBeVisible();
});
