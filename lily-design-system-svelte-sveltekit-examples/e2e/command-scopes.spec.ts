import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// A command palette whose first character picks the scope (tasks.md P82-T6). Each prefix relabels the listbox and the
// polite status says the scope once; typing within a scope says nothing new.

test.beforeEach(async ({ page }) => {
    await page.goto("/command-scopes");
    await page.waitForLoadState("networkidle");
});

const box = (page: import("@playwright/test").Page) => page.getByRole("searchbox");
const status = (page: import("@playwright/test").Page) => page.getByRole("status");

for (const [prefix, name, said, first] of [
    [">", "Commands", "Searching commands", "Save all"],
    ["@", "Symbols", "Searching symbols", "budgetTotal"],
    [":", "Go to line", "Going to a line", null],
] as const) {
    test(`"${prefix}" searches ${name.toLowerCase()}`, async ({ page }) => {
        await expect(page.getByRole("listbox", { name: "Files", exact: true })).toBeVisible();
        await box(page).focus();
        await page.keyboard.type(prefix);
        // Attached, not visible: the line scope's list is empty until a number is typed.
        const list = page.getByRole("listbox", { name, exact: true });
        await expect(list).toBeAttached();
        await expect(status(page)).toHaveText(said);
        if (first) await expect(list.getByRole("option").first()).toHaveText(first);
        else {
            await page.keyboard.type("42");
            await expect(list.getByRole("option")).toHaveText(["Line 42"]);
        }
    });
}

test("typing within a scope says nothing new, and clearing the prefix goes back to files", async ({
    page,
}) => {
    await box(page).focus();
    await page.keyboard.type("@");
    await expect(status(page)).toHaveText("Searching symbols");
    await page.keyboard.type("total");
    await expect(page.getByRole("listbox", { name: "Symbols" }).getByRole("option")).toHaveText([
        "budgetTotal",
        "totalByMonth",
    ]);
    await expect(status(page)).toHaveText("Searching symbols");
    await box(page).fill("");
    await expect(page.getByRole("listbox", { name: "Files", exact: true })).toBeVisible();
    await expect(status(page)).toHaveText("Searching files");
});

test("an option is chosen by keyboard", async ({ page }) => {
    await box(page).focus();
    await page.keyboard.type(">close");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(page.locator(".command-scopes-chosen")).toHaveText("Chosen: Close editor");
});

test("passes axe in a scope", async ({ page }) => {
    await box(page).focus();
    await page.keyboard.type("@");
    const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
});
