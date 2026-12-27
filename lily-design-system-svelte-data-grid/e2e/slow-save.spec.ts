import { test, expect, type Page } from "@playwright/test";

// tasks.md P89-T1 (§8.170 to §8.172) in a real browser: where the focus is while a save runs, after it succeeds and after
// it fails, and that leaving the editor does not save twice.

const cell = (page: Page) => page.locator(".data-table-body .data-table-td").first();
const editor = (page: Page) => page.getByRole("textbox", { name: "Name" });

async function finishSave(page: Page) {
    await expect(cell(page)).toHaveAttribute("aria-busy", "true");
    await page.evaluate(() => window.dispatchEvent(new Event("finish-save")));
}

test.beforeEach(async ({ page }) => {
    await page.goto("/?slow-save");
    await cell(page).dblclick();
    await editor(page).fill("Bea");
});

test("a slow save keeps its editor and focus, then gives the focus back to the cell", async ({
    page,
}) => {
    await page.keyboard.press("Enter");
    await expect(cell(page)).toHaveAttribute("aria-busy", "true");
    await expect(editor(page)).toBeFocused();
    await page.keyboard.type("x");
    await page.keyboard.press("Enter");
    await expect(editor(page)).toHaveValue("Bea");
    await finishSave(page);
    await expect(cell(page)).toBeFocused();
    await expect(cell(page)).toHaveText("Bea");
    await expect(page.locator("#calls")).toHaveText("1");
});

test("a failed save keeps the draft, and Enter tries again", async ({ page }) => {
    await page.getByLabel("Fail").evaluate((box: HTMLInputElement) => box.click());
    await page.keyboard.press("Enter");
    await finishSave(page);
    await expect(page.locator(".data-grid-cell-error")).toHaveText("Name was not saved");
    await expect(page.locator(".data-grid-status")).toHaveText("Name was not saved");
    await expect(editor(page)).toBeFocused();
    await expect(editor(page)).toHaveValue("Bea");
    await page.getByLabel("Fail").evaluate((box: HTMLInputElement) => box.click());
    await page.keyboard.press("Enter");
    await finishSave(page);
    await expect(cell(page)).toHaveText("Bea");
    await expect(page.locator("#calls")).toHaveText("2");
});

test("leaving the editor saves once and does not take the focus back", async ({ page }) => {
    const elsewhere = page.getByRole("button", { name: "Elsewhere" });
    await elsewhere.focus();
    await finishSave(page);
    await expect(cell(page)).toHaveText("Bea");
    await expect(elsewhere).toBeFocused();
    await expect(page.locator("#calls")).toHaveText("1");
});
