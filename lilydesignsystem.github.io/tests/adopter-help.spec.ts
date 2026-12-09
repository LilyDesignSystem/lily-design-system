import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Help for adopters (tasks.md P50-T16): the FAQ's troubleshooting answers and search box, the best-practices guide and
// the accessibility recipes, each rendered from its docs/{route}/index.md.

test("the FAQ's search box narrows the questions and says how many match", async ({ page }) => {
    await page.goto("/faq/");
    const search = page.getByRole("searchbox", {
        name: "Search the questions and troubleshooting answers",
    });
    const entries = page.locator(".faq-entry");
    const total = await entries.count();
    await search.fill("focus ring");
    const ring = page.getByRole("heading", {
        name: "The focus ring disappeared when I changed its colour",
    });
    await expect(ring).toBeVisible();
    await expect(
        page.getByRole("heading", { name: "Is there a Figma kit for designers?" }),
    ).toBeHidden();
    const shown = await page.locator(".faq-entry:not([hidden])").count();
    expect(shown).toBeGreaterThan(0);
    expect(shown).toBeLessThan(total);
    await expect(page.getByRole("status")).toHaveText(`${shown} of ${total} answers match`);
    // Every word must match, in any order and any case.
    await search.fill("STICKY header");
    await expect(
        page.getByRole("heading", { name: "A sticky header hides the field that has focus" }),
    ).toBeVisible();
    await expect(ring).toBeHidden();
    // A part with no matching question is hidden with its heading.
    await expect(page.getByRole("heading", { level: 2, name: "Getting started" })).toBeHidden();
    await search.fill("no question says this xyzzy");
    await expect(page.getByRole("status")).toHaveText(`0 of ${total} answers match`);
    await search.fill("");
    await expect(page.locator(".faq-entry:not([hidden])")).toHaveCount(total);
    await expect(page.getByRole("status")).toHaveText("");
});

test("without script, the FAQ shows every answer and no search box", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/faq/");
    await expect(
        page.getByRole("heading", { name: "The page scrolls sideways on a phone" }),
    ).toBeVisible();
    await expect(page.getByRole("searchbox")).toHaveCount(0);
    await context.close();
});

for (const [route, title, heading] of [
    ["/best-practices/", "Best practices", "Start small"],
    ["/accessibility-recipes/", "Accessibility recipes", "Name an icon-only button"],
] as const) {
    test(`${title} renders, resolves its links, passes axe and fits 320px`, async ({ page }) => {
        await page.setViewportSize({ width: 320, height: 800 });
        await page.goto(route);
        await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
        await expect(page.getByRole("heading", { level: 2, name: heading })).toBeVisible();
        const relative = await page.$$eval(".doc-render a[href]", (as) =>
            as
                .map((a) => a.getAttribute("href")!)
                .filter((h) => !/^(https?:|mailto:|#|\/)/.test(h)),
        );
        expect(relative).toEqual([]);
        const results = await new AxeBuilder({ page }).analyze();
        expect(results.violations.map((v) => v.id)).toEqual([]);
        const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);
    });
}

test("the FAQ links to both guides, and the site map lists all three", async ({ page }) => {
    await page.goto("/faq/");
    await page.locator(".page-intro").getByRole("link", { name: "Best practices" }).click();
    await expect(page).toHaveURL(/\/best-practices\/$/);
    await page.goto("/en-001/site-map/");
    for (const name of [
        "Frequently asked questions and troubleshooting",
        "Best practices",
        "Accessibility recipes",
    ]) {
        await expect(page.getByRole("link", { name, exact: true })).toHaveCount(1);
    }
});
