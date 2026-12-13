import { test, expect, type Page } from "@playwright/test";

// The themes' "Nest navigation" section (tasks.md P66-T3): the new level slides in from the side it comes from, mirrored
// for right-to-left, with no slide for reduced motion, and rows that are hidden stay hidden.

const NAV = ".nest-nav";

async function openDrawer(page: Page, rtl = false) {
    await page.goto("/nest-nav");
    await page.waitForLoadState("networkidle");
    // The locale picker writes the root's dir when the app hydrates (the server's <html> has none). A dir set before that
    // write is reset to ltr, as seen once on a loaded machine (tasks.md P74-T3), so wait for it first.
    await page.waitForFunction(() => document.documentElement.hasAttribute("dir"));
    if (rtl) await page.evaluate(() => (document.documentElement.dir = "rtl"));
    await page.getByRole("button", { name: "All services" }).click();
    return page
        .getByRole("dialog", { name: "All services" })
        .getByRole("navigation", { name: "Services" });
}

const slide = (page: Page) =>
    page.locator(`${NAV} .nest-list[data-current]`).evaluate((list) => ({
        name: getComputedStyle(list).animationName,
        side: getComputedStyle(list).getPropertyValue("--lily-nest-side").trim(),
    }));

for (const rtl of [false, true]) {
    test(`a level slides in ${rtl ? "mirrored for right-to-left" : "from the end side"}`, async ({
        page,
    }) => {
        await page.emulateMedia({ reducedMotion: "no-preference" });
        const nav = await openDrawer(page, rtl);
        expect((await slide(page)).name).toBe("none");
        await nav.getByRole("button", { name: "Appointments", exact: true }).click();
        expect(await slide(page)).toEqual({ name: "lily-nest-forward", side: rtl ? "-1" : "1" });
        await nav.getByRole("button", { name: "Back to all services" }).click();
        expect((await slide(page)).name).toBe("lily-nest-back");
    });
}

test("a link takes the theme's link colour, not the browser's blue", async ({ page }) => {
    const nav = await openDrawer(page);
    const link = nav.getByRole("link", { name: "Urgent care" });
    const [colour, expected] = await link.evaluate((a) => {
        const probe = a.appendChild(document.createElement("span"));
        probe.style.color = "var(--lily-link)";
        const value = getComputedStyle(probe).color;
        probe.remove();
        return [getComputedStyle(a).color, value];
    });
    expect(colour).toBe(expected);
});

test("reduced motion changes the level at once", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const nav = await openDrawer(page);
    await nav.getByRole("button", { name: "Appointments", exact: true }).click();
    expect((await slide(page)).name).toBe("none");
});

test("the rows are a plain list, hidden rows stay hidden and nothing scrolls sideways", async ({
    page,
}) => {
    await page.setViewportSize({ width: 320, height: 640 });
    const nav = await openDrawer(page);
    await expect(nav.locator(".nest-list").first()).toHaveCSS("list-style-type", "none");
    await nav.getByRole("button", { name: "Appointments", exact: true }).click();
    // The opening button and the other rows of the level above are [hidden] and must not be drawn.
    for (const hidden of await nav.locator("[hidden]").all()) await expect(hidden).toBeHidden();
    await expect(nav.getByRole("link")).toHaveText(["All appointments"]);
    await page.waitForTimeout(300);
    expect(await nav.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
    expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    ).toBeLessThanOrEqual(0);
});
