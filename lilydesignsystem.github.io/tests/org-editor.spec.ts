import { test, expect } from "@playwright/test";

test.describe("org editor page", () => {
    test("renders, names all ten frameworks, and links its Markdown sibling", async ({ page }) => {
        const res = await page.goto("/org-editor/");
        expect(res!.status()).toBeLessThan(400);
        await expect(page.getByRole("heading", { level: 1 })).toHaveText("Org editor");
        await expect(page).toHaveTitle(/Org editor — Lily Design System/);
        for (const fw of [
            "Svelte",
            "React",
            "Vue",
            "Solid",
            "Angular",
            "HTML",
            "Web Components",
            "Alpine.js",
            "Nunjucks",
            "Blazor",
        ]) {
            await expect(page.getByRole("rowheader", { name: fw, exact: true })).toBeVisible();
        }
        await expect(page.getByRole("link", { name: "Markdown editor" })).toHaveAttribute(
            "href",
            "/markdown-editor/",
        );
    });
});
