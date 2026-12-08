import { test, expect } from "@playwright/test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pickerBarLabels } from "@lilydesignsystem/html-locale-translations";
import english from "@lilydesignsystem/html-locale-translations/en-001";

// tasks.md P41-T9: every page's header pickers are named with the English label pack's `pickers` names. The pages are
// static HTML, so the names are written in each page; this test reads them against the pack, so a page that drifts
// from the pack (or a pack that changes) fails here.
const names = pickerBarLabels(english);
const pages = join(__dirname, "..", "pages");

function headerPages(dir: string): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) return headerPages(path);
        return entry.name.endsWith(".html") &&
            readFileSync(path, "utf8").includes('class="site-header-pickers"')
            ? [path]
            : [];
    });
}

test("every page's header pickers carry the English pack's names", () => {
    const found = headerPages(pages);
    expect(found.length).toBeGreaterThan(30);
    for (const path of found) {
        const html = readFileSync(path, "utf8");
        for (const [tag, key] of [
            ["theme-picker", "theme"],
            ["locale-picker", "locale"],
            ["text-size-picker", "textSize"],
        ] as const) {
            const label = new RegExp(`<${tag}\\s[^>]*?label="([^"]*)"`).exec(html)?.[1];
            expect(label, `${path} <${tag}>`).toBe(names[key]);
        }
    }
});

test("the home page's picker buttons are named from the pack", async ({ page }) => {
    await page.goto("/");
    const header = page.locator(".site-header-pickers");
    for (const key of ["theme", "locale", "textSize"] as const)
        await expect(header.getByRole("button", { name: names[key], exact: true })).toBeVisible();
});
