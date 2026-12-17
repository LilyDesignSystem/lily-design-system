import { test, expect, type Page } from "@playwright/test";

// Ported from the SvelteKit examples app's e2e/tag-editor.spec.ts (tasks.md P96-T42); the assertions are the same.
// A controlled tag input (tasks.md P96-T16, the Roadmaps tracker's "Tag input"): committed tags apart from the draft; a
// refused addition keeps the draft (TagInputDiv's onadd returns false); a refused rename followed by Cancel puts the old
// name back and focus on its Rename button; keyboard-only removal moves focus to the next Remove button; existing tags
// offered as buttons.

async function open(page: Page) {
    await page.goto("/tag-editor");
    await page.waitForLoadState("networkidle");
    return page.getByRole("group", { name: "Tags", exact: true });
}

test("a refused tag keeps the draft, with the error linked", async ({ page }) => {
    const editor = await open(page);
    const field = editor.getByRole("textbox", { name: "Add a tag" });
    await field.fill("cardiology");
    await field.press("Enter");
    await expect(field).toHaveValue("cardiology");
    await expect(field).toBeFocused();
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(field).toHaveAccessibleDescription("cardiology is already a tag");
    // Corrected, it is added and the field clears.
    await field.fill("Cardiac rehabilitation");
    await field.press("Enter");
    await expect(field).toHaveValue("");
    const current = editor.getByRole("group", { name: "Current tags" });
    await expect(current.getByRole("listitem")).toHaveCount(4);
    await expect(editor.getByRole("status")).toHaveText("Added Cardiac rehabilitation.");
});

test("a refused rename keeps the new name; Cancel puts the old one back and focus on Rename", async ({
    page,
}) => {
    const editor = await open(page);
    await editor.getByRole("button", { name: "Rename Pharmacy" }).click();
    const rename = editor.getByRole("textbox", { name: "New name for Pharmacy" });
    await expect(rename).toBeFocused();
    await rename.fill("Maternity");
    await rename.press("Enter");
    // Refused: still open, the typed name kept, the error linked, focus in the field.
    await expect(rename).toHaveValue("Maternity");
    await expect(rename).toBeFocused();
    await expect(rename).toHaveAccessibleDescription("Maternity is already a tag");
    await editor.getByRole("button", { name: "Cancel" }).click();
    await expect(rename).toHaveCount(0);
    const renameButton = editor.getByRole("button", { name: "Rename Pharmacy" });
    await expect(renameButton).toBeFocused();
    // Starting again shows no stale error.
    await renameButton.press("Enter");
    const again = editor.getByRole("textbox", { name: "New name for Pharmacy" });
    await expect(again).toHaveValue("Pharmacy");
    await expect(again).not.toHaveAttribute("aria-invalid", "true");
    // Escape cancels too.
    await again.press("Escape");
    await expect(editor.getByRole("button", { name: "Rename Pharmacy" })).toBeFocused();
});

test("an accepted rename returns focus to the renamed tag's Rename button", async ({ page }) => {
    const editor = await open(page);
    await editor.getByRole("button", { name: "Rename Pharmacy" }).click();
    const rename = editor.getByRole("textbox", { name: "New name for Pharmacy" });
    await rename.fill("Community pharmacy");
    await rename.press("Enter");
    await expect(editor.getByRole("button", { name: "Rename Community pharmacy" })).toBeFocused();
    await expect(editor.getByRole("status")).toHaveText("Renamed Pharmacy to Community pharmacy.");
});

test("removing tags by keyboard alone moves focus to the next Remove button, then the field", async ({
    page,
}) => {
    const editor = await open(page);
    await editor.getByRole("button", { name: "Remove Cardiology" }).focus();
    await page.keyboard.press("Enter");
    await expect(editor.getByRole("button", { name: "Remove Maternity" })).toBeFocused();
    await expect(editor.getByRole("status")).toHaveText("Removed Cardiology.");
    await page.keyboard.press("Enter");
    await expect(editor.getByRole("button", { name: "Remove Pharmacy" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(editor.getByRole("textbox", { name: "Add a tag" })).toBeFocused();
    await expect(editor.getByRole("group", { name: "Current tags" })).toHaveCount(0);
});

test("removing the last tag moves focus to the one before it", async ({ page }) => {
    const editor = await open(page);
    await editor.getByRole("button", { name: "Remove Pharmacy" }).focus();
    await page.keyboard.press("Space");
    await expect(editor.getByRole("button", { name: "Remove Maternity" })).toBeFocused();
});

test("an existing tag can be chosen, and a long one wraps", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    const editor = await open(page);
    const field = editor.getByRole("textbox", { name: "Add a tag" });
    await field.fill("dig");
    const offered = editor.getByRole("list", { name: "Tags in use" });
    await expect(offered.getByRole("button")).toHaveCount(1);
    await offered.getByRole("button", { name: "Add Digital front door" }).click();
    await expect(field).toHaveValue("");
    await expect(field).toBeFocused();
    await expect(editor.getByRole("button", { name: "Remove Digital front door" })).toBeVisible();
    // A long tag in use, one long word, wraps inside the page; this page refuses it as too long, and the draft stays.
    await field.fill("pneumono");
    const long = offered.getByRole("button", { name: /^Add Pneumonoultramicroscopic/ });
    // Neither the button nor the page scrolls sideways: the word breaks inside the button.
    expect(await long.evaluate((b) => b.scrollWidth <= b.clientWidth)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        320,
    );
    await long.click();
    await expect(field).toHaveValue("pneumono");
    await expect(field).toHaveAccessibleDescription("A tag must be 24 characters or fewer");
});
