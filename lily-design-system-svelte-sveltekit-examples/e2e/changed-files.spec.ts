import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// The files an agent reply changed (tasks.md P82-T5). The counts are text, read with each file even with colours forced
// off; the coloured bar is decoration and hidden; each reply's Undo undoes that reply only and says so once.

test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active" });
    await page.goto("/changed-files");
    await page.waitForLoadState("networkidle");
});

test("each file's counts are read with it, with colours forced off", async ({ page }) => {
    const reply1 = page.getByRole("list", { name: "Files changed in Reply 1" });
    await expect(reply1.getByRole("link", { name: "src/budget.ts" })).toHaveAccessibleDescription(
        "12 lines added, 3 removed",
    );
    await expect(reply1.getByRole("link", { name: "README.md" })).toHaveAccessibleDescription(
        "1 line added, 0 removed",
    );
    const reply2 = page.getByRole("list", { name: "Files changed in Reply 2" });
    await expect(reply2.getByRole("link", { name: "src/paths.ts" })).toHaveAccessibleDescription(
        "2 lines added, 2 removed",
    );
    // The bar carries nothing a reader needs.
    for (const bar of await page.locator(".document-list-item-bar").all())
        await expect(bar).toHaveAttribute("aria-hidden", "true");
});

test("one Undo per reply, by keyboard: it undoes that reply only and says so once", async ({
    page,
}) => {
    const undo = page.getByRole("button", { name: "Undo the changes from this reply" });
    await expect(undo).toHaveCount(2);
    await expect(undo.first()).toHaveAccessibleDescription("Reply 1: add the budget totals");
    await undo.first().focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("status")).toHaveText("Undone: 2 files from Reply 1 restored.");
    await expect(
        page.getByRole("heading", { name: "Reply 1: add the budget totals" }),
    ).toBeFocused();
    await expect(undo).toHaveCount(1);
    await expect(undo).toHaveAccessibleDescription("Reply 2: rename the drafts folder");
});

test("passes axe with colours forced off", async ({ page }) => {
    const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
});
