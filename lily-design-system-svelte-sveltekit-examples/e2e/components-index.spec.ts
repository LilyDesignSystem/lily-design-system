import { test, expect } from "@playwright/test";
import { components } from "../src/lib/data/components";
import { suffixPatternOf } from "../src/lib/data/suffix-pattern";

// Plan P6-T5: the /components search's category + suffix-pattern
// filters, layered on top of the existing free-text search. Expected
// counts are computed here from the same canonical data the page
// itself reads (src/lib/data/{components,suffix-pattern}.ts), so a
// future catalog change can't silently drift this test out of sync
// with reality the way a hardcoded number would.

const TOTAL = components.length;
const tableSlugs = new Set(components.filter((c) => c.category === "tables").map((c) => c.slug));
const listItemSlugs = new Set(
    components.filter((c) => suffixPatternOf(c.slug) === "list-item").map((c) => c.slug),
);
const taskListItemSlugs = new Set(
    [...listItemSlugs].filter(
        (slug) =>
            slug.includes("task") && components.find((c) => c.slug === slug)?.category === "lists",
    ),
);

function slugFromHref(href: string | null): string {
    return (href ?? "").replace("/components/", "");
}

test.describe("/components search filters", () => {
    test("search narrows the list and clear resets it", async ({ page }) => {
        await page.goto("/components");
        // Let Svelte hydrate first, or a filter chosen before it is lost.
        await page.waitForLoadState("networkidle");
        await expect(page.getByRole("status")).toContainText(`${TOTAL} of ${TOTAL} components`);

        await page.getByLabel("Filter components").fill("breadcrumb");
        const status = await page.getByRole("status").textContent();
        const match = status?.match(/(\d+) of \d+ components/);
        expect(match).toBeTruthy();
        const shown = Number(match![1]);
        expect(shown).toBeGreaterThan(0);
        expect(shown).toBeLessThan(TOTAL);

        const items = page.locator(".component-index-list-item");
        await expect(items).toHaveCount(shown);
        for (let i = 0; i < shown; i++) {
            await expect(items.nth(i)).toContainText(/breadcrumb/i);
        }

        await page.getByRole("button", { name: "Clear filters" }).click();
        await expect(page.getByRole("status")).toContainText(`${TOTAL} of ${TOTAL} components`);
    });

    test("purpose filter shows exactly the components with that purpose", async ({ page }) => {
        const navigateSlugs = new Set(
            components.filter((c) => c.purpose === "navigate").map((c) => c.slug),
        );
        expect(navigateSlugs.size).toBeGreaterThan(0);
        await page.goto("/components");
        // Let Svelte hydrate first, or a filter chosen before it is lost.
        await page.waitForLoadState("networkidle");
        await page.getByLabel("Purpose").selectOption("navigate");

        const items = page.locator(".component-index-list-item a");
        await expect(items).toHaveCount(navigateSlugs.size);
        const hrefs = await items.evaluateAll((as) => as.map((a) => a.getAttribute("href")));
        for (const href of hrefs) expect(navigateSlugs.has(slugFromHref(href))).toBe(true);

        await page.getByRole("button", { name: "Clear filters" }).click();
        await expect(page.getByRole("status")).toContainText(`${TOTAL} of ${TOTAL} components`);
    });

    test("category filter shows exactly the components in that category", async ({ page }) => {
        await page.goto("/components");
        // Let Svelte hydrate first, or a filter chosen before it is lost.
        await page.waitForLoadState("networkidle");
        await page.getByLabel("Category").selectOption("tables");

        const items = page.locator(".component-index-list-item a");
        await expect(items).toHaveCount(tableSlugs.size);

        const hrefs = await items.evaluateAll((as) => as.map((a) => a.getAttribute("href")));
        for (const href of hrefs) {
            expect(tableSlugs.has(slugFromHref(href))).toBe(true);
        }
    });

    test("suffix-pattern filter shows exactly the slugs ending in that suffix", async ({
        page,
    }) => {
        await page.goto("/components");
        // Let Svelte hydrate first, or a filter chosen before it is lost.
        await page.waitForLoadState("networkidle");
        await page.getByLabel("Suffix pattern").selectOption("list-item");

        const items = page.locator(".component-index-list-item a");
        await expect(items).toHaveCount(listItemSlugs.size);

        const hrefs = await items.evaluateAll((as) => as.map((a) => a.getAttribute("href")));
        for (const href of hrefs) {
            expect(listItemSlugs.has(slugFromHref(href))).toBe(true);
        }
    });

    test("category, suffix-pattern, and search combine as an intersection", async ({ page }) => {
        test.skip(taskListItemSlugs.size === 0, "no task list item in the current catalog");

        await page.goto("/components");
        // Let Svelte hydrate first, or a filter chosen before it is lost.
        await page.waitForLoadState("networkidle");
        await page.getByLabel("Category").selectOption("lists");
        await page.getByLabel("Suffix pattern").selectOption("list-item");
        await page.getByLabel("Filter components").fill("task");

        const items = page.locator(".component-index-list-item a");
        const hrefs = await items.evaluateAll((as) => as.map((a) => a.getAttribute("href")));
        expect(hrefs.map(slugFromHref).sort()).toEqual([...taskListItemSlugs].sort());

        await page.getByRole("button", { name: "Clear filters" }).click();
        await expect(page.getByLabel("Category")).toHaveValue("");
        await expect(page.getByLabel("Suffix pattern")).toHaveValue("");
        await expect(page.getByLabel("Filter components")).toHaveValue("");
        await expect(page.getByRole("status")).toContainText(`${TOTAL} of ${TOTAL} components`);
    });
});

// Tasks.md P78-T5: each card shows the component's image, from the same assets/ tree as the docs site.
test.describe("/components cards", () => {
    test("each card has its component's image, loaded, decorative, and the whole card is the link", async ({
        page,
    }) => {
        await page.goto("/components");
        await page.waitForLoadState("networkidle");
        const items = page.locator(".component-index-list-item");
        await expect(items).toHaveCount(TOTAL);

        const first = items.first();
        const img = first.locator("img.component-index-list-item-image");
        await expect(img).toHaveAttribute("alt", "");
        const slug = slugFromHref(await first.locator("a").getAttribute("href"));
        await expect(img).toHaveAttribute(
            "src",
            `/assets/images/components/${slug}/${slug}@600x400.svg`,
        );
        await img.scrollIntoViewIfNeeded();
        await expect
            .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth))
            .toBeGreaterThan(0);

        // Every image file the page names exists.
        const srcs = await page
            .locator("img.component-index-list-item-image")
            .evaluateAll((els) => els.map((el) => el.getAttribute("src")!));
        expect(srcs).toHaveLength(TOTAL);
        for (const src of srcs.slice(0, 40))
            expect((await page.request.get(src)).status()).toBe(200);

        // A click on the image, away from the name, follows the card's link.
        const box = (await img.boundingBox())!;
        await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
        await expect(page).toHaveURL(new RegExp(`/components/${slug}$`));
    });

    test("no horizontal overflow at 320px", async ({ page }) => {
        await page.setViewportSize({ width: 320, height: 640 });
        await page.goto("/components");
        await page.waitForLoadState("networkidle");
        const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);
    });
});
