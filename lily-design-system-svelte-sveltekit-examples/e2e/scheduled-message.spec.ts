import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Send a message later (tasks.md P82-T7). The time zone starts unchosen whatever the browser's zone, scheduling without it
// says what is missing, and once chosen the send time is said with the zone named.

test.use({ timezoneId: "Asia/Tokyo" });

test.beforeEach(async ({ page }) => {
    await page.goto("/scheduled-message");
    await page.waitForLoadState("networkidle");
});

test("the time zone is never assumed, even when the browser has one", async ({ page }) => {
    await expect(page.getByRole("combobox", { name: "Time zone" })).toHaveValue("");
    await page.getByRole("textbox", { name: "Send at" }).fill("2026-12-14T09:00");
    const message = page.getByRole("textbox", { name: "Message" });
    await message.focus();
    await page.keyboard.type("Happy birthday!");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("status")).toHaveText(
        "Choose a time zone to schedule this message.",
    );
    await expect(message).toHaveValue("Happy birthday!");
});

test("by keyboard: the zone is chosen, the send time names it, and Enter schedules", async ({
    page,
}) => {
    await page.getByRole("textbox", { name: "Send at" }).fill("2026-12-14T09:00");
    await page.getByRole("combobox", { name: "Time zone" }).selectOption("Africa/Lagos");
    await expect(page.locator(".scheduled-message-when")).toHaveText(
        "Sends on 14 December 2026 at 09:00, Lagos time (Africa/Lagos).",
    );
    const message = page.getByRole("textbox", { name: "Message" });
    await message.focus();
    await page.keyboard.type("Happy birthday!");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("status")).toHaveText(
        "Scheduled for 14 December 2026 at 09:00, Lagos time (Africa/Lagos).",
    );
    await expect(message).toHaveValue("");
    await expect(page.getByRole("listitem")).toContainText("Happy birthday!");
});

test("passes axe", async ({ page }) => {
    await page.getByRole("textbox", { name: "Send at" }).fill("2026-12-14T09:00");
    await page.getByRole("combobox", { name: "Time zone" }).selectOption("Asia/Kolkata");
    const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
});
