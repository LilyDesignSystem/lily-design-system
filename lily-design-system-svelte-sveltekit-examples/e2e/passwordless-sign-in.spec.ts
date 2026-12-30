import { test, expect } from "@playwright/test";

// The PasswordlessSignIn composition: every failed send takes focus to the error summary, even when the words are the
// same as last time, and a sent link moves focus to the confirmation.

test("each failure takes focus, and the confirmation takes focus when the link is sent", async ({
    page,
}) => {
    await page.goto("/passwordless-sign-in");
    await page.waitForLoadState("networkidle");
    const notice = page.locator(".error-notice");
    const send = page.getByRole("button", { name: "Send sign-in link" });
    const email = page.getByRole("textbox", { name: /Work email/ });

    // The same rejected input twice: the words do not change, focus still goes to them.
    await send.press("Enter");
    await expect(notice).toBeFocused();
    await send.press("Enter");
    await expect(notice).toBeFocused();

    await email.fill("sam@example.org");
    for (let attempt = 0; attempt < 2; attempt++) {
        await email.press("Enter");
        await expect(notice).toContainText("We could not send the link.");
        await expect(notice).toBeFocused();
    }

    await email.press("Enter");
    await expect(page.locator(".passwordless-sign-in-sent")).toBeFocused();
    await expect(page.locator(".passwordless-sign-in-sent")).toContainText("sam@example.org");
});
