import { expect, test } from "@playwright/test";

// editable-form was renamed inline-edit-form on 2026-12-14 (tasks.md P84-T4); the old pages redirect.
for (const [from, to] of [
    ["/components/editable-form/", "/components/inline-edit-form/"],
    ["/svelte/components/editable-form/", "/svelte/components/inline-edit-form/"],
    ["/blazor/components/editable-form/", "/blazor/components/inline-edit-form/"],
]) {
    test(`${from} redirects to ${to}`, async ({ page }) => {
        await page.goto(from);
        await expect(page).toHaveURL(new RegExp(`${to.replace(/\//g, "\\/")}$`));
        await expect(page.getByRole("heading", { level: 1 })).toContainText(/inline ?edit ?form/i);
    });
}
