import { test, expect } from "@playwright/test";

// The contact form: errors are linked to their fields and summarised in a summary that takes focus; a valid form is confirmed.
test("an empty form gets an error summary with focus, and each field its own error", async ({
    page,
}) => {
    await page.goto("/contact-form/");
    await page.getByRole("button", { name: "Send message" }).click();
    const summary = page.getByRole("alert", { name: "There is a problem" });
    await expect(summary).toBeFocused();
    await expect(summary.getByRole("link")).toHaveText([
        "Enter your full name",
        "Enter your email address",
        "Enter your message",
    ]);
    const name = page.getByLabel("Full name");
    await expect(name).toHaveAttribute("aria-invalid", "true");
    await expect(name).toHaveAccessibleDescription("Enter your full name Enter your full name");
});

test("a malformed email is explained, and a valid form is confirmed", async ({ page }) => {
    await page.goto("/contact-form/");
    await page.getByLabel("Full name").fill("Sam Example");
    await page.getByLabel("Email address").fill("sam.example.com");
    await page.getByLabel("Message").fill("Hello");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByRole("alert").getByRole("link")).toHaveText([
        "Enter an email address in the correct format, like name@example.com",
    ]);
    await page.getByLabel("Email address").fill("sam@example.com");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByRole("status")).toContainText("Thank you, Sam Example.");
});
