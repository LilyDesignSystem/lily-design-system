import { test, expect, type Page } from "@playwright/test";

// A translated page loads its own language and no other (tasks.md P99-T19): the page bodies were once one
// script of 2.9 MB gzipped, holding every translation. In-site navigation is checked too, because the preload
// list in the app entry names stylesheets only, and SvelteKit's router has to load the rest itself. The header, footer
// and picker words are one language's too (P99-T20).

const hydrated = (page: Page) => expect(page.locator("html")).toHaveAttribute("data-theme", /.+/);

test("a translated page downloads its own language only", async ({ page }) => {
    const scripts: Promise<string>[] = [];
    page.on("response", (response) => {
        if (response.url().endsWith(".js")) scripts.push(response.text());
    });
    await page.goto("/cy-gb/about/");
    await hydrated(page);
    await page.waitForLoadState("networkidle");
    const all = (await Promise.all(scripts)).join("\n");
    // Page headings from src/lib/pages/why/{cy,de,fr}.html.
    expect(all).toContain("Yr achos dros Lily");
    expect(all).not.toContain("Das Argument für Lily");
    expect(all).not.toContain("Les arguments en faveur de Lily");
    // The header's skip link and the picker names, from src/lib/ui/ and the label packs.
    expect(all).toContain("Neidio i'r prif gynnwys");
    expect(all).not.toContain("Passer au contenu principal");
    expect(all).not.toContain("முதன்மை உள்ளடக்கத்திற்குச் செல்");
    expect(all).not.toContain("Zeitzonen");
});

test("the header and footer change language with in-site navigation", async ({ page }) => {
    await page.goto("/cy-gb/about/");
    await hydrated(page);
    // The first link of the page, by its target: this test reads its words and says nothing about how it behaves.
    const skip = page.locator('a[href="#main"]');
    await expect(skip).toHaveText("Neidio i'r prif gynnwys");
    await page.evaluate(() => {
        Object.assign(window, { sameDocument: true });
        const link = Object.assign(document.createElement("a"), {
            href: "/fr-fr/about/",
            textContent: "fr",
            id: "to-french",
        });
        document.body.prepend(link);
    });

    await page.locator("#to-french").click();
    await expect(page).toHaveURL(/\/fr-fr\/about\/$/);
    await expect(skip).toHaveText("Passer au contenu principal");
    await expect(page.locator("html")).toHaveAttribute("lang", "fr-FR");
    await expect(page.locator("header").getByRole("button", { name: "Thèmes" })).toBeVisible();
    expect(await page.evaluate(() => "sameDocument" in window)).toBe(true);
});

test("in-site navigation renders the next page, with its stylesheet, without reloading", async ({
    page,
}) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/cy-gb/about/");
    await hydrated(page);
    await page.evaluate(() => Object.assign(window, { sameDocument: true }));

    await page.locator('footer a[href="/cy-gb/why/"]').click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Yr achos dros Lily");

    // The home page has a stylesheet of its own.
    await page.locator("header a.site-brand").click();
    await expect(page).toHaveURL(/\/cy-gb\/$/);
    await expect(page.locator('link[rel="stylesheet"][href*="HomeTiles"]')).toHaveCount(1);
    expect(await page.evaluate(() => "sameDocument" in window)).toBe(true);
    expect(errors).toEqual([]);
});
