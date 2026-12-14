import { expect, test } from "@playwright/test";

// tasks.md P83-T2: the components search finds the helper packages too, so "editor" finds the two editors.
test("searching components for editor lists the Markdown and Org editors under Helper packages", async ({
    page,
}) => {
    await page.goto("/components/");
    const helpers = page.getByRole("list", { name: "Helper package list" });
    // The page is server-rendered; type again until the script has hydrated and the query takes effect.
    await expect(async () => {
        await page.getByLabel("Search components").fill("editor");
        expect(await helpers.getByRole("listitem").count()).toBeLessThan(5);
    }).toPass();
    await expect(
        helpers.getByRole("link", { name: "markdown-editor", exact: true }),
    ).toHaveAttribute("href", "/markdown-editor/");
    await expect(helpers.getByRole("link", { name: "org-editor", exact: true })).toHaveAttribute(
        "href",
        "/org-editor/",
    );
    await expect(helpers.getByText("@lilydesignsystem/svelte-org-editor")).toBeVisible();
    // A helper that does not match is not listed.
    await expect(helpers.getByRole("link", { name: "theme-picker", exact: true })).toHaveCount(0);
});

test("a purpose filter hides the helper packages, which have no purpose", async ({ page }) => {
    await page.goto("/components/");
    await expect(page.getByRole("list", { name: "Helper package list" })).toBeVisible();
    await expect(async () => {
        await page.getByLabel("Purpose").selectOption("navigate");
        expect(await page.getByRole("list", { name: "Helper package list" }).count()).toBe(0);
    }).toPass();
});
