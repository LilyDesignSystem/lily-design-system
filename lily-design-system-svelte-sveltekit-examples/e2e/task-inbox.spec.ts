import AxeBuilder from "@axe-core/playwright";
import { test, expect, type Page } from "@playwright/test";

// The clinical task inbox (tasks.md P91-T3): counts, words for status, overdue and unread, named buttons, focus after a
// task leaves, and the monthly rule of docs/patterns/recurring-dates.

test.beforeEach(async ({ page }) => {
    await page.goto("/task-inbox");
    await page.waitForLoadState("networkidle");
});

const item = (page: Page, title: string) =>
    page.getByRole("listitem").filter({ has: page.getByRole("heading", { name: title }) });

test("queues have counts, and status, overdue and unread are words", async ({ page }) => {
    await expect(page.getByRole("radio", { name: "Results (2)" })).toBeChecked();
    const potassium = item(page, "Review potassium result");
    await expect(potassium).toContainText("Unread");
    await expect(potassium).toContainText("To do");
    await expect(potassium).toContainText("Overdue by 3 days: 27 December 2026");
    await expect(item(page, "Review chest X-ray report")).toContainText("Due today");
});

test("each action is named for its task, and reading one keeps focus on it", async ({ page }) => {
    await page.getByRole("button", { name: "Mark as read Review potassium result" }).click();
    await expect(item(page, "Review potassium result")).not.toContainText("Unread");
    await expect(page.getByRole("button", { name: "Done Review potassium result" })).toBeFocused();
    await page
        .getByRole("button", { name: "Snooze until tomorrow Review potassium result" })
        .click();
    await expect(item(page, "Review potassium result")).toContainText("Snoozed");
    await expect(page.getByRole("status")).toContainText("Snoozed until 31 December 2026");
});

test("a done task leaves, focus moves on, and an empty queue says so", async ({ page }) => {
    await page.getByRole("button", { name: "Done Review potassium result" }).click();
    await expect(page.getByRole("radio", { name: "Results (1)" })).toBeChecked();
    await expect(
        page.getByRole("button", { name: "Done Review chest X-ray report" }),
    ).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByText("There are no tasks in this queue.")).toBeVisible();
    await expect(page.getByRole("radio", { name: "Results (0)" })).toBeFocused();
});

test("monthly: a last day stays a last day, and a short month does not move later dates", async ({
    page,
}) => {
    await page.getByRole("radio", { name: "Recurring checks (2)" }).check();
    for (const [title, dates] of [
        ["Review warfarin dosing", ["31 January 2027", "28 February 2027", "31 March 2027"]],
        ["Check the vaccine fridge log", ["30 January 2027", "28 February 2027", "30 March 2027"]],
    ] as const) {
        for (const date of dates) {
            await page.getByRole("button", { name: `Done ${title}` }).click();
            await expect(item(page, title)).toContainText(date);
        }
    }
});

test("fits 320px and passes axe", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        320,
    );
    const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
    expect(results.violations.map((violation) => violation.id)).toEqual([]);
});
