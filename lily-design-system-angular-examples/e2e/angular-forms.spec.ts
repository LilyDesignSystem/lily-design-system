import { expect, test } from "@playwright/test";

// Lily's form controls in an Angular reactive form (tasks.md P96-T47): LilyFormControl lets formControlName reach
// TextInput, Select, RadioGroup, SwitchButton and CheckboxInput, both ways, with touched and disabled.

const value = (page: import("@playwright/test").Page) =>
    page
        .locator(".angular-forms-value")
        .textContent()
        .then((text) => JSON.parse(text ?? "{}"));

test("the form's initial values reach the Lily controls", async ({ page }) => {
    await page.goto("/angular-forms");
    await page.waitForLoadState("networkidle");
    await expect(page.getByRole("combobox", { name: "Clinic" })).toHaveValue("four-elms");
    await expect(page.getByRole("radio", { name: "Email" })).toBeChecked();
    await expect(page.getByRole("switch", { name: "Reminders" })).toHaveAttribute(
        "aria-checked",
        "true",
    );
    await expect(page.getByRole("checkbox", { name: /I agree/ })).not.toBeChecked();
});

test("what the person enters reaches the form", async ({ page }) => {
    await page.goto("/angular-forms");
    await page.waitForLoadState("networkidle");
    await page.getByRole("textbox", { name: "Full name" }).fill("Ada Lovelace");
    await page.getByRole("combobox", { name: "Clinic" }).selectOption("riverside");
    await page.getByRole("radio", { name: "Phone call" }).check();
    await page.getByRole("switch", { name: "Reminders" }).click();
    await page.getByRole("checkbox", { name: /I agree/ }).check();
    await expect
        .poll(() => value(page))
        .toEqual({
            name: "Ada Lovelace",
            clinic: "riverside",
            contact: "phone",
            reminders: false,
            consent: true,
        });
});

test("a required field left empty shows its error once touched", async ({ page }) => {
    await page.goto("/angular-forms");
    await page.waitForLoadState("networkidle");
    await expect(page.getByText("Enter your full name")).toHaveCount(0);
    await page.getByRole("textbox", { name: "Full name" }).focus();
    await page.keyboard.press("Tab");
    await expect(page.getByText("Enter your full name")).toBeVisible();
});

test("disabling the form disables the native controls", async ({ page }) => {
    await page.goto("/angular-forms");
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: "Lock the form" }).click();
    await expect(page.getByRole("textbox", { name: "Full name" })).toBeDisabled();
    await expect(page.getByRole("switch", { name: "Reminders" })).toBeDisabled();
    await expect(page.getByRole("radio", { name: "Email" })).toBeDisabled();
    await page.getByRole("button", { name: "Unlock the form" }).click();
    await expect(page.getByRole("textbox", { name: "Full name" })).toBeEnabled();
});
