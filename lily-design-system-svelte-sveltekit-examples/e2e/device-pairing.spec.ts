import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Pair a device with a code (tasks.md P82-T7). The code is text beside the QR image, the countdown is a timer that is not
// live, expiry and revokes are said once, and a revoke moves focus to the list's heading. Playwright drives the clock.

test.beforeEach(async ({ page }) => {
    await page.clock.install();
    await page.goto("/device-pairing");
    await page.waitForLoadState("networkidle");
});

test("the code is text beside the QR image, and the countdown is a timer that is not live", async ({
    page,
}) => {
    await expect(
        page.getByRole("img", { name: "QR code for the pairing code 4821 7390" }),
    ).toBeVisible();
    await expect(page.locator(".device-pairing-code")).toHaveText("4821 7390");
    await expect(page.getByText("This code works for 10 minutes.")).toBeVisible();
    const timer = page.getByRole("timer", { name: "Time left" });
    await expect(timer).toHaveText("10:00");
    await page.clock.runFor(18_000);
    await expect(timer).toHaveText("9:42");
    // A timer is off by default; nothing makes it live.
    await expect(timer).not.toHaveAttribute("aria-live", /polite|assertive/);
    await expect(page.getByRole("status")).toHaveText("");
});

test("the code expires once, says so, and a new one can be had by keyboard", async ({ page }) => {
    await page.clock.runFor(600_000);
    await expect(page.getByRole("status")).toHaveText(
        "This code has expired. Get a new code to pair a device.",
    );
    await expect(page.getByRole("timer")).toHaveCount(0);
    const again = page.getByRole("button", { name: "Get a new code" });
    await again.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".device-pairing-code")).toHaveText("1693 5048");
    await expect(page.getByRole("timer", { name: "Time left" })).toHaveText("10:00");
    await expect(page.getByRole("status")).toHaveText("");
});

test("each device is revoked by its own named button, said once, focus to the heading", async ({
    page,
}) => {
    const list = page.getByRole("list", { name: "Paired devices" });
    await expect(list.getByRole("listitem")).toHaveCount(2);
    const revoke = page.getByRole("button", { name: "Revoke Pixel 8" });
    await revoke.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("status")).toHaveText("Pixel 8 can no longer sign in.");
    await expect(page.getByRole("heading", { name: "Paired devices" })).toBeFocused();
    await expect(list.getByRole("listitem")).toHaveCount(1);
    await expect(page.getByRole("button", { name: "Revoke Kitchen tablet" })).toBeVisible();
});

test("passes axe", async ({ page }) => {
    const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
});
