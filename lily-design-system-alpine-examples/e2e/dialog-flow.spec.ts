import { test, expect } from "@playwright/test";

// The dialog flow page's three dialogs: each is a real modal <dialog>, Escape closes it, and focus returns to the opener.
test("the confirm dialog deletes only on its confirm button, and focus returns to the page", async ({
    page,
}) => {
    await page.goto("/dialog-flow/");
    const opener = page.getByRole("button", { name: "Delete account" });
    await expect(opener).toHaveAccessibleDescription("Opens a confirmation dialog");
    await opener.focus();
    await expect(page.getByRole("tooltip")).toBeVisible();
    await page.keyboard.press("Enter");
    const confirm = page.getByRole("dialog", { name: "Delete your account?" });
    await expect(confirm).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(confirm).toBeHidden();
    await expect(opener).toBeFocused();
    await expect(page.getByRole("status").first()).toHaveText("");
    await opener.click();
    await confirm.getByRole("button", { name: "Delete permanently" }).click();
    await expect(page.getByText("Account has been deleted.")).toBeVisible();
    await expect(opener).toBeDisabled();
});

test("the help drawer is a modal dialog: the page behind is inert, and Close returns focus", async ({
    page,
}) => {
    await page.goto("/dialog-flow/");
    const opener = page.getByRole("button", { name: "Open help panel" });
    await opener.click();
    const drawer = page.getByRole("dialog", { name: "Need help?" });
    await expect(drawer).toBeVisible();
    expect(await drawer.evaluate((d: HTMLDialogElement) => d.matches(":modal"))).toBe(true);
    await drawer.getByRole("button", { name: "Close" }).click();
    await expect(drawer).toBeHidden();
    await expect(opener).toBeFocused();
});

// WCAG 1.4.13 (tasks.md P65-T19): Escape dismisses the tooltip while focus or the pointer is still on its trigger, and the
// next visit shows it again.
test("Escape dismisses the delete tooltip, and a later visit shows it again", async ({ page }) => {
    await page.goto("/dialog-flow/");
    await page.waitForLoadState("networkidle");
    const opener = page.getByRole("button", { name: "Delete account" });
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
