import { test, expect } from "@playwright/test";

// The results inbox, ported from the SvelteKit reference (as in the React app) (e2e/clinic-pages.spec.ts there). axe and the responsive sweep cover the
// page in e2e/accessibility.spec.ts and e2e/responsive.spec.ts.

test.describe("results inbox", () => {
    test("select-all is mixed while only some rows are chosen", async ({ page }) => {
        await page.goto("/results-inbox");
        const all = page.getByRole("checkbox", { name: "Select all results" });
        await page.getByRole("checkbox", { name: "Select Potassium for JONES, Mary" }).check();
        await expect
            .poll(() => all.evaluate((el: HTMLInputElement) => el.indeterminate))
            .toBe(true);
        await all.check();
        await expect(page.getByRole("checkbox", { name: /^Select .+ for / })).toHaveCount(3);
        for (const box of await page.getByRole("checkbox", { name: /^Select .+ for / }).all())
            await expect(box).toBeChecked();
        await expect
            .poll(() => all.evaluate((el: HTMLInputElement) => el.indeterminate))
            .toBe(false);
    });

    test("a bulk action says what it did once, in words per row, and focus stays on its button", async ({
        page,
    }) => {
        await page.goto("/results-inbox");
        const status = page.getByRole("status");
        const review = page.getByRole("button", { name: "Mark selected as reviewed" });
        await review.click();
        await expect(status).toHaveText("Select at least one result first.");
        await page.getByRole("checkbox", { name: "Select Sodium for NGUYEN, Linh" }).check();
        await review.focus();
        await page.keyboard.press("Enter");
        await expect(status).toHaveText("1 marked as reviewed.");
        await expect(review).toBeFocused();
        const row = page.getByRole("row", { name: /NGUYEN, Linh/ });
        await expect(row).toContainText("Reviewed by Dr A. Rahman at 09:30");
        await expect(page.getByRole("row", { name: /JONES, Mary/ })).toContainText("Not reviewed");
        await expect(page.locator(".results-inbox-coverage")).toContainText("2 not yet reviewed");
    });

    test("flags and priority are words, not colour", async ({ page }) => {
        await page.goto("/results-inbox");
        const jones = page.getByRole("row", { name: /JONES, Mary/ });
        await expect(jones).toContainText("High");
        await expect(jones).toContainText("Urgent");
        await expect(jones).toHaveAttribute("data-priority", "urgent");
    });
});

test("P53-T11: the results inbox names the scope of its list", async ({ page }) => {
    await page.goto("/results-inbox");
    await expect(page.locator("main")).toContainText(
        /Example General Practice \(invented\), results received today/,
    );
});
