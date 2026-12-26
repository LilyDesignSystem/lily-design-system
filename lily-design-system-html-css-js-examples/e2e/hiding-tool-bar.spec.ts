import { test, expect, type Page } from "@playwright/test";

// A toolbar that hides on scroll never hides from the keyboard (tasks.md P92-T4; recipes/tool-bar/hides-on-scroll.html).
// axe runs over this page in accessibility.spec.ts.
const bar = (page: Page) => page.getByRole("toolbar", { name: "Page actions" });
const action = (page: Page, name: string) => bar(page).getByRole("button", { name });
// Two frames each time: two scrolls in one frame are one scroll event.
const scrollTo = (page: Page, top: number) =>
    page.evaluate(async (y) => {
        window.scrollTo(0, y);
        for (let i = 0; i < 2; i++) await new Promise(requestAnimationFrame);
    }, top);
// Playwright calls an element that is off screen visible, so ask where it is.
const shown = (page: Page) => expect(bar(page)).toBeInViewport({ ratio: 1 });
const away = (page: Page) => expect(bar(page)).not.toBeInViewport();

async function open(page: Page) {
    await page.goto("/hiding-tool-bar.html");
    await page.waitForFunction(() => {
        const link = document.querySelector(
            "link[data-lily-theme-picker]",
        ) as HTMLLinkElement | null;
        return link !== null && link.sheet !== null;
    });
    await shown(page);
}

test("it goes as the page scrolls down and comes back as it scrolls up", async ({ page }) => {
    await open(page);
    await scrollTo(page, 500);
    await away(page);
    await scrollTo(page, 300);
    await shown(page);
});

test("Tab into the hidden toolbar shows it, and it stays while the focus is inside", async ({
    page,
}) => {
    await open(page);
    await page
        .getByRole("region", { name: "Actions for this page" })
        .getByRole("button")
        .last()
        .focus();
    await scrollTo(page, 100);
    await scrollTo(page, 500);
    await away(page);
    await page.keyboard.press("Tab");
    await expect(action(page, "Print")).toBeFocused();
    await shown(page);
    await page.keyboard.press("ArrowRight");
    await expect(action(page, "Save for later")).toBeFocused();
    await scrollTo(page, 900);
    await expect(bar(page)).toHaveAttribute("data-away");
    await shown(page);
    await expect(action(page, "Save for later")).toBeInViewport({ ratio: 1 });
    // The focus leaves it, and it may go again.
    await page.keyboard.press("Shift+Tab");
    await expect(action(page, "Save for later")).not.toBeFocused();
    await scrollTo(page, 100);
    await scrollTo(page, 500);
    await away(page);
});

test("a hidden toolbar is still in the accessibility tree", async ({ page }) => {
    await open(page);
    await scrollTo(page, 500);
    await away(page);
    await expect(bar(page).getByRole("button")).toHaveCount(3);
});

test("it never hides under reduced motion, the system's or the page's own", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page);
    await scrollTo(page, 500);
    await expect(bar(page)).toHaveAttribute("data-away");
    await shown(page);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await away(page);
    await page.evaluate(() => document.documentElement.setAttribute("data-motion", "reduce"));
    await shown(page);
});

test("every action in it is in the page as well, and the page's end scrolls clear of it", async ({
    page,
}) => {
    await open(page);
    const names = await bar(page).getByRole("button").allTextContents();
    const inPage = page.getByRole("region", { name: "Actions for this page" }).getByRole("button");
    expect((await inPage.allTextContents()).map((t) => t.trim())).toEqual(
        names.map((t) => t.trim()),
    );
    await scrollTo(page, 100_000);
    const room = await inPage.last().evaluate((button) => {
        const height = document.querySelector<HTMLElement>(".hiding-tool-bar")!.offsetHeight;
        return innerHeight - height - button.getBoundingClientRect().bottom;
    });
    expect(room).toBeGreaterThan(-1); // a pixel for rounding: without the padding it is the whole bar
});
