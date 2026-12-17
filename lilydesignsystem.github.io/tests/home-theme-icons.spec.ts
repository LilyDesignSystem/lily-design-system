import { expect, test } from "@playwright/test";

// The home page's theme row (tasks.md P95-T17): twelve theme buttons, light and dark first. A press applies the theme the
// way the header's theme picker does (data-theme on the root, the theme's stylesheet, the choice kept), marks itself with
// aria-pressed, and the header picker shows the same theme; the choice survives a reload. No sideways scroll at 320px.
const NAMES = [
    "Light",
    "Dark",
    "Dracula",
    "GitHub",
    "Nord",
    "Synthwave",
    "Cupcake",
    "Cyberpunk",
    "Forest",
    "Night",
    "Retro",
    "Corporate",
];

test("the home page's theme row switches the site theme like the theme picker", async ({
    page,
}) => {
    await page.setViewportSize({ width: 1024, height: 900 });
    await page.goto("/");
    const row = page.getByRole("list", { name: "Themes" });
    await expect(row.getByRole("button")).toHaveText(NAMES);
    // The theme picker sets data-theme when it mounts, so this waits for hydration before any click.
    await expect(page.locator("html")).toHaveAttribute("data-theme", /.+/);

    await row.getByRole("button", { name: "Dracula" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dracula");
    await expect(page.locator('link[data-lily-theme-picker][href$="/dracula.css"]')).toHaveCount(1);
    await expect(row.getByRole("button", { name: "Dracula" })).toHaveAttribute(
        "aria-pressed",
        "true",
    );
    await expect(row.locator('[aria-pressed="true"]')).toHaveCount(1);

    // The header picker applied it, so it kept the choice where it keeps its own.
    expect(await page.evaluate(() => localStorage.getItem("lily-site-theme"))).toBe("dracula");

    // Kept, like a choice made in the picker.
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dracula");
    await expect(
        page.getByRole("list", { name: "Themes" }).getByRole("button", { name: "Dracula" }),
    ).toHaveAttribute("aria-pressed", "true");

    await page.getByRole("list", { name: "Themes" }).getByRole("button", { name: "Light" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    await page.setViewportSize({ width: 320, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
    );
});
