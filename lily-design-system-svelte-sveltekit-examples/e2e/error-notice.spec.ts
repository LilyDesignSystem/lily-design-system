import { test, expect } from "@playwright/test";

// The ErrorNotice composition: nothing until there is an error; after a failed send it is an alert that takes focus,
// and its link goes to the field.

test("absent until the send fails, then focused, and its link reaches the field", async ({
    page,
}) => {
    await page.goto("/error-notice");
    await page.waitForLoadState("networkidle");
    const notice = page.locator(".error-notice");
    await expect(notice).toHaveCount(0);

    await page.getByRole("button", { name: "Find booking" }).click();
    await expect(notice).toBeFocused();
    await expect(notice).toHaveAttribute("role", "alert");

    await notice.getByRole("link", { name: "Enter a booking reference" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#booking-reference")).toBeFocused();

    await page.locator("#booking-reference").fill("AB12");
    await page.getByRole("button", { name: "Find booking" }).click();
    await expect(notice).toHaveCount(0);
});
