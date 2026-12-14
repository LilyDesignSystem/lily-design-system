import { test, expect } from "@playwright/test";

// The whole-item link (P83-T1): one link per list item, in its heading, whose target covers the item; the item shows
// its focus ring; other links inside the item stay above it and keep their own targets.
test.beforeEach(async ({ page }) => {
    await page.goto("/whole-item-link.html");
    await page.waitForFunction(() => {
        const link = document.querySelector(
            "link[data-lily-theme-picker]",
        ) as HTMLLinkElement | null;
        return link !== null && link.sheet !== null;
    });
});

test("each item has one item link, named by its heading", async ({ page }) => {
    const items = page.locator("main .collection-list-item");
    await expect(items).toHaveCount(2);
    await expect(items.nth(0).locator("[data-lily-item-link]")).toHaveAccessibleName(
        "Children's routine immunisations, morning",
    );
    await expect(items.nth(1).getByRole("link")).toHaveCount(1);
    await expect(items.nth(1).getByRole("link")).toHaveAccessibleName(
        "Flu vaccinations, afternoon",
    );
});

test("the item's text and tags are the link's target, and the other links keep their own", async ({
    page,
}) => {
    const hit = await page.evaluate(() => {
        const item = document.querySelector("main .collection-list-item")!;
        // The first line box: a link that wraps has a bounding box whose centre can fall between its two lines.
        const at = (el: Element) => {
            const r = el.getClientRects()[0];
            return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        };
        const ps = item.querySelectorAll("p");
        const target = (el: Element | null) => el?.closest("a")?.getAttribute("href");
        return {
            detail: target(at(ps[1])),
            tag: target(at(item.querySelector(".tag")!)),
            chevron: target(at(item.querySelector("svg")!)),
            series: target(at(ps[0].querySelector("a")!)),
            location: target(at(ps[2].querySelector("a")!)),
        };
    });
    expect(hit.detail).toBe("#session-morning");
    expect(hit.tag).toBe("#session-morning");
    expect(hit.chevron).toBe("#session-morning");
    expect(hit.series).toBe("#series");
    expect(hit.location).toBe("#four-elms");
});

test("the chevron is hidden from assistive technology", async ({ page }) => {
    await expect(page.locator("main .collection-list-item svg").first()).toHaveAttribute(
        "aria-hidden",
        "true",
    );
});

test("keyboard focus on the link draws a visible ring round the item", async ({ page }) => {
    const item = page.locator("main .collection-list-item").first();
    const link = item.locator("[data-lily-item-link]");
    // Safari does not Tab to links by default, so focus the link from script after a key press, which still counts
    // as keyboard focus for :focus-visible in every engine.
    await page.keyboard.press("Shift");
    await link.focus();
    await expect(link).toBeFocused();
    expect(await link.evaluate((a) => a.matches(":focus-visible"))).toBe(true);
    const ring = await item.evaluate((el) => {
        const cs = getComputedStyle(el);
        return { style: cs.outlineStyle, width: cs.outlineWidth };
    });
    expect(ring.style).toBe("solid");
    expect(ring.width).toBe("2px");
});
