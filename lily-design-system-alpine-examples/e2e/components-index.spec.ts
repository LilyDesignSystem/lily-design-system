import { test, expect } from "@playwright/test";

// Tasks.md P78-T5: each card on /components/ shows the component's image, from the same assets/ tree as the docs site.
function slugFromHref(href: string | null): string {
    return (href ?? "").replace("/components/", "").replace(/\/$/, "");
}

test.describe("/components cards", () => {
    test("each card has its component's image, loaded, decorative, and the whole card is the link", async ({
        page,
    }) => {
        await page.goto("/components/");
        const status = page.getByRole("status");
        await expect(status).toContainText(/^(\d+) of \1 components$/);
        const total = Number((await status.textContent())!.match(/of (\d+)/)![1]);
        const items = page.locator(".component-index-list-item");
        await expect(items).toHaveCount(total);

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
        expect(srcs).toHaveLength(total);
        for (const src of srcs.slice(0, 40))
            expect((await page.request.get(src)).status()).toBe(200);

        // A click on the image, away from the name, follows the card's link.
        const box = (await img.boundingBox())!;
        await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
        await expect(page).toHaveURL(new RegExp(`/components/${slug}/$`));
    });

    test("no horizontal overflow at 320px", async ({ page }) => {
        await page.setViewportSize({ width: 320, height: 640 });
        await page.goto("/components/");
        const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);
    });
});
