import { test, expect } from "@playwright/test";

// Search and filter by keyboard: the category combobox follows the WAI-ARIA pattern, and the count is a status message.
test("a category is chosen with the arrow keys and Enter, and removing it restores the list", async ({
    page,
}) => {
    await page.goto("/search-and-filter/");
    const status = page.getByRole("status").first();
    await expect(status).toHaveText("8 products");
    const combo = page.getByRole("combobox", { name: "Category" });
    await combo.fill("e");
    await expect(combo).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    const second = page.getByRole("listbox", { name: "Categories" }).getByRole("option").nth(1);
    await expect(second).toHaveAttribute("aria-selected", "true");
    await expect(combo).toHaveAttribute("aria-activedescendant", "combo-option-1");
    const chosen = (await second.textContent()) ?? "";
    await page.keyboard.press("Enter");
    await expect(combo).toBeFocused();
    await expect(combo).toHaveValue("");
    await expect(page.getByRole("group", { name: "Active filters" })).toContainText(chosen);
    const rows = page.getByRole("table", { name: "Product catalogue" }).locator("tbody tr");
    for (const row of await rows.all())
        await expect(row.getByRole("cell").first()).toHaveText(chosen);
    await page.getByRole("button", { name: `Remove filter ${chosen}` }).click();
    await expect(status).toHaveText("8 products");
    await expect(combo).toBeFocused();
});

test("Escape closes the list, and the search narrows the table with prices in the product's currency", async ({
    page,
}) => {
    await page.goto("/search-and-filter/");
    const combo = page.getByRole("combobox", { name: "Category" });
    await combo.fill("Furn");
    await expect(combo).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(combo).toHaveAttribute("aria-expanded", "false");
    await page.getByLabel("Search products by name").fill("desk");
    await expect(page.getByRole("status").first()).toHaveText("2 products");
    await expect(page.getByRole("row", { name: /Standing desk/ })).toContainText("US$499.00");
});
