import { test, expect } from "@playwright/test";

// The settings page: switches say their state, and Save is confirmed in a status message that a later change clears.
test("a switch toggles its state, and Save is announced until the next change", async ({
    page,
}) => {
    await page.goto("/settings-page/");
    const dark = page.getByRole("switch", { name: "Dark mode" });
    await expect(dark).toHaveAttribute("aria-checked", "false");
    await dark.press("Enter");
    await expect(dark).toHaveAttribute("aria-checked", "true");
    await expect(page.getByRole("radio", { name: "Medium" })).toBeChecked();
    await page.getByRole("button", { name: "Save settings" }).click();
    await expect(page.getByRole("status")).toHaveText("Settings saved.");
    await page.getByRole("radio", { name: "Large" }).check();
    await expect(page.getByRole("status")).toHaveText("");
});
