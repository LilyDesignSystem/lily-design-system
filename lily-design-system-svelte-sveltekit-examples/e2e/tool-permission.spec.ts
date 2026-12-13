import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// An agent asks before it acts (tasks.md P82-T4), by keyboard alone. The request names the action and its target, focus
// moves to it when it appears and to the record when it is answered, the outcome is said once, and a request left
// unanswered is denied, never approved. The page's clock is Playwright's, so the minute passes at once.

async function request(page: Page) {
    await page.clock.install();
    await page.goto("/tool-permission");
    await page.waitForLoadState("networkidle");
    const start = page.getByRole("button", { name: "Tidy up my drafts" });
    await start.focus();
    await page.keyboard.press("Enter");
    const group = page.getByRole("group", { name: "Delete 3 files in the Drafts folder?" });
    await expect(group).toBeFocused();
    return group;
}

const outcome = (page: Page) => page.getByRole("status");
const summary = (page: Page) => page.locator(".tool-call-summary");

test("the request names the action and its target, and has focus when it appears", async ({
    page,
}) => {
    const group = await request(page);
    await expect(page.locator(".tool-call-status")).toHaveText("Waiting for you");
    await expect(page.getByRole("group", { name: "Files", exact: true })).toContainText(
        "drafts/notes-copy.txt",
    );
    await expect(group.getByRole("button", { name: "Allow" })).toBeVisible();
    await expect(group.getByRole("button", { name: "Deny" })).toBeVisible();
    await expect(outcome(page)).toHaveText("");
});

test("Allow by keyboard: the outcome is said once and focus moves to the record", async ({
    page,
}) => {
    await request(page);
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Allow" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(outcome(page)).toHaveText(
        "Allowed: the 3 files in the Drafts folder were deleted.",
    );
    await expect(summary(page)).toBeFocused();
    await expect(page.locator(".tool-call-status")).toHaveText("Allowed");
    await expect(page.getByRole("button", { name: "Allow" })).toHaveCount(0);
    // Said once: the minute running out afterwards changes nothing.
    await page.clock.runFor(120_000);
    await expect(outcome(page)).toHaveText(
        "Allowed: the 3 files in the Drafts folder were deleted.",
    );
});

test("Deny by keyboard", async ({ page }) => {
    await request(page);
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Deny" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(outcome(page)).toHaveText("Denied: nothing was deleted.");
    await expect(summary(page)).toBeFocused();
});

test("a request left unanswered is denied, never approved", async ({ page }) => {
    await request(page);
    await page.clock.runFor(59_000);
    await expect(page.locator(".tool-call-status")).toHaveText("Waiting for you");
    await page.clock.runFor(2_000);
    await expect(outcome(page)).toHaveText("No answer within a minute, so nothing was deleted.");
    await expect(page.locator(".tool-call-status")).toHaveText("Not answered");
    await expect(page.getByRole("button", { name: "Allow" })).toHaveCount(0);
});

test("passes axe while asking and once answered", async ({ page }) => {
    await request(page);
    const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
    expect(
        (await new AxeBuilder({ page }).withTags(tags).analyze()).violations.map((v) => v.id),
    ).toEqual([]);
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    expect(
        (await new AxeBuilder({ page }).withTags(tags).analyze()).violations.map((v) => v.id),
    ).toEqual([]);
});
