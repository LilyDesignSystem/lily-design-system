import { test, expect } from "@playwright/test";

// tasks.md P80-T3 in a real browser: on a column with editOnType, a typed letter opens the editor with that letter,
// the rest of the typing follows it, and Enter reports the value once; composed text (an input method's commit,
// inserted as text with no key events) lands in the editor once.

test.beforeEach(async ({ page }) => {
    await page.goto("/?edit-on-type");
    await expect(page.locator(".data-table-body tr")).toHaveCount(2);
});

const nameCell = (page: import("@playwright/test").Page) =>
    page.locator(".data-table-body tr").first().locator(".data-table-td").first();

test("typing on a cell edits it, and the value arrives once", async ({ page }) => {
    await nameCell(page).focus();
    await page.keyboard.type("Bea");
    const input = page.getByRole("textbox", { name: "Name" });
    await expect(input).toBeFocused();
    await expect(input).toHaveValue("Bea");
    await page.keyboard.press("Enter");
    await expect(page.locator("#edits li")).toHaveText(["Bea"]);
    await expect(nameCell(page)).toHaveText("Bea");
});

test("composed text lands in the editor once", async ({ page }) => {
    await nameCell(page).focus();
    // An input method's first key arrives as "Process": the grid opens the editor empty and leaves the key alone.
    await nameCell(page).dispatchEvent("keydown", {
        key: "Process",
        bubbles: true,
        cancelable: true,
    });
    const input = page.getByRole("textbox", { name: "Name" });
    await expect(input).toBeFocused();
    await expect(input).toHaveValue("");
    await page.keyboard.insertText("田中");
    await expect(input).toHaveValue("田中");
    await page.keyboard.press("Enter");
    await expect(page.locator("#edits li")).toHaveText(["田中"]);
});
