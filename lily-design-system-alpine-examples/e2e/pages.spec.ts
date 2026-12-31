import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { PAGES as COMPOSED } from "../src/pages/index.mjs";

/** The theme stylesheet arrives after first paint and its colour transitions would otherwise be measured half-way. */
async function settled(page: Page) {
    await page.waitForLoadState("networkidle");
    await page.evaluate(() =>
        Promise.all(
            document
                .getAnimations()
                .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
                .map((a) => a.finished.catch(() => undefined)),
        ),
    );
}

const PAGES = [
    "/",
    "/components/",
    "/helpers/",
    "/helpers/data-grid/",
    "/helpers/kanban-board/",
    "/helpers/calendar/",
    "/helpers/gantt-chart/",
    ...COMPOSED.map((p) => `/${p.slug}/`),
];

// Rules axe reports wrongly on a page, each with its reason.
const falsePositives: Record<string, string[]> = {
    // An open branch's treeitem is named by its own link (aria-labelledby), as the tree pattern wants, but axe compares
    // that name with all the text inside the item, the nested pages included. e2e/tree-nav.spec.ts pins the names.
    "/tree-nav/": ["label-content-name-mismatch"],
    // A day is named by its date, and the event buttons inside it have their own names; axe counts their text as the day's.
    "/helpers/calendar/": ["label-content-name-mismatch"],
};

for (const path of PAGES) {
    test(`${path} has no axe violations and no console errors`, async ({ page }) => {
        const errors: string[] = [];
        page.on("console", (m) => {
            if (m.type() === "error") errors.push(m.text());
        });
        page.on("pageerror", (e) => errors.push(String(e)));
        await page.goto(path);
        await settled(page);
        await expect(page.locator("h1")).toBeVisible();
        const results = await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
            .disableRules(falsePositives[path] ?? [])
            .analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
        expect(errors).toEqual([]);
    });
}

test("the components index filters as you type", async ({ page }) => {
    await page.goto("/components/");
    const status = page.getByRole("status");
    // The whole catalog at first ("N of N"), read from the page rather than pinned, so a new component does not
    // break the test.
    await expect(status).toContainText(/^(\d+) of \1 components$/);
    const total = (await status.textContent())!.match(/of (\d+)/)![1];
    await page.getByLabel("Search components").fill("kanban");
    await expect(status).toContainText(new RegExp(`\\d+ of ${total}`));
    await expect(status).not.toContainText(`${total} of ${total}`);
    await expect(page.getByRole("link", { name: "KanbanTable", exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Accordion", exact: true })).toBeHidden();
});

test("the theme switcher changes the stylesheet and is remembered", async ({ page }) => {
    await page.goto("/");
    await page.getByLabel("Theme").selectOption("abyss");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "abyss");
    await expect(page.locator("#lily-theme-link")).toHaveAttribute("href", "/themes/abyss.css");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "abyss");
});

test("a component page runs its demo: a switch toggles", async ({ page }) => {
    await page.goto("/components/switch-button/");
    const demo = page.locator("#demo [role=switch]");
    await expect(demo).toHaveAttribute("aria-checked", "false");
    await demo.click();
    await expect(demo).toHaveAttribute("aria-checked", "true");
});
