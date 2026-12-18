import { expect, test } from "@playwright/test";

// The number, date and checkbox fields in real engines (tasks.md P86-T6): a browser holds text that is not yet a number or a
// date, and says only that its value is blank. jsdom does not do this.
test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Edit" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog", { name: "Edit roadmap" })).toBeVisible();
});

const unread = (input: HTMLInputElement) => input.validity.badInput;

test("a number typed a key at a time arrives whole, and the box is ticked with Space", async ({
    page,
}) => {
    const dose = page.getByRole("spinbutton", { name: "Dose" });
    await dose.focus();
    await page.keyboard.type("-1.5");
    await expect(dose).toHaveValue("-1.5");
    await page.getByRole("checkbox", { name: "Agreed" }).focus();
    await page.keyboard.press("Space");
    await page.keyboard.press("Enter");
    await expect(page.locator("#log")).toHaveText('done:{"dose":"-1.5","agree":"true"}');
});

test("half a number is refused in the field's own words, not saved as blank", async ({ page }) => {
    const dose = page.getByRole("spinbutton", { name: "Dose" });
    await dose.focus();
    await page.keyboard.type("-");
    expect(await dose.evaluate(unread)).toBe(true);
    await page.keyboard.press("Enter");
    await expect(dose).toBeFocused();
    await expect(dose).toHaveAccessibleDescription("Gwall: Enter a number");
    expect(await dose.evaluate(unread)).toBe(true);
});

test("a cancel clears half a number", async ({ page }) => {
    const dose = page.getByRole("spinbutton", { name: "Dose" });
    await dose.focus();
    await page.keyboard.type("-");
    await page.locator("#restart").evaluate((button: HTMLElement) => button.click());
    await expect.poll(() => dose.evaluate(unread)).toBe(false);
    await expect(dose).toHaveValue("");
});
