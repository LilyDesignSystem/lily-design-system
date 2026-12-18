import { expect, test } from "@playwright/test";

// The record editor's form in real engines (tasks.md P85-T3): Enter while busy, the error prefix as screen readers
// hear it, an attribute read again on focus, and a control beside a field.
test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Edit" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog", { name: "Edit roadmap" })).toBeVisible();
});

test("Enter while busy confirms nothing; Enter when idle confirms", async ({ page }) => {
    await page.locator("#busy").focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("form", { name: "Roadmap details" })).toHaveAttribute(
        "aria-busy",
        "true",
    );
    const title = page.getByRole("textbox", { name: "Title" });
    await title.focus();
    // Not the End key, which does not move the caret in Firefox or WebKit on a Mac.
    await title.evaluate((input: HTMLInputElement) =>
        input.setSelectionRange(input.value.length, input.value.length),
    );
    await page.keyboard.type(" plan");
    await page.keyboard.press("Enter");
    await expect(page.locator("#log")).toHaveText("");
    await page.locator("#busy").focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("form", { name: "Roadmap details" })).not.toHaveAttribute(
        "aria-busy",
    );
    await title.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#log")).toHaveText('done:{"title":"Records plan"}');
});

test("the Welsh error prefix is read with the error as the field's description", async ({
    page,
}) => {
    const title = page.getByRole("textbox", { name: "Title" });
    await title.fill("");
    await title.press("Enter");
    await expect(title).toBeFocused();
    await expect(title).toHaveAccessibleDescription("Gwall: Enter a title");
    await expect(page.locator(".record-editor-error-prefix")).toHaveText("Gwall:");
});

test("a function attribute is read again when its control takes focus", async ({ page }) => {
    const when = page.getByLabel("When");
    await expect(when).toHaveAttribute("max", "2026-12-14");
    await page.locator("#midnight").focus();
    await page.keyboard.press("Enter");
    await expect(when).toHaveAttribute("max", "2026-12-14");
    await when.focus();
    await expect(when).toHaveAttribute("max", "2026-12-15");
});

test("a Today button beside the date sets it, and Done returns it", async ({ page }) => {
    await page.locator("#today").focus();
    await page.keyboard.press("Enter");
    await expect(page.getByLabel("When")).toHaveValue("2026-12-14");
    await page.getByRole("button", { name: "Done" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#log")).toHaveText('done:{"when":"2026-12-14"}');
});
