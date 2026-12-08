import { test, expect } from "@playwright/test";

// tasks.md P41-T9: the header pickers' names come from the English label pack's `pickers` section (src/picker-names.ts),
// not from hand-written words.
test("the header pickers are named from the English label pack", async ({ page }) => {
    await page.goto("/");
    const header = page.locator(".site-header-pickers");
    for (const name of ["Themes", "Locales", "Text Sizes"])
        await expect(header.getByRole("button", { name, exact: true })).toBeVisible();
});
