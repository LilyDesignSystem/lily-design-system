import AxeBuilder from "@axe-core/playwright";
import { test, expect, type Page } from "@playwright/test";

// Tree navigation (tasks.md P70-T2): one Tab stop, the WAI-ARIA tree keys, Enter follows the link, and the pointer can
// open a branch without following it.

async function open(page: Page) {
    await page.goto("/tree-nav");
    await page.waitForLoadState("networkidle");
    // The prerendered page answers keys only once it hydrates: press End until it moves focus, then let go of focus.
    await expect(async () => {
        await item(page, "Getting started").focus();
        await page.keyboard.press("End");
        await expect(item(page, "Contact us")).toBeFocused({ timeout: 500 });
    }).toPass();
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
}

const tree = (page: Page) => page.getByRole("navigation", { name: "Handbook" }).getByRole("tree");
const item = (page: Page, name: string) => tree(page).getByRole("treeitem", { name, exact: true });

test("Tab reaches the current page, and the tree is one Tab stop", async ({ page }) => {
    await open(page);
    // Tab from the top of the page until focus reaches the tree: it lands on the current page.
    for (let i = 0; i < 40; i++) {
        await page.keyboard.press("Tab");
        if (await tree(page).evaluate((t) => t.contains(document.activeElement))) break;
    }
    await expect(item(page, "Your first appointment")).toBeFocused();
    await expect(item(page, "Getting started")).toHaveAttribute("aria-expanded", "true");
    await expect(item(page, "Clinics")).toHaveAttribute("aria-expanded", "false");
    await expect(tree(page).getByRole("link", { name: "Your first appointment" })).toHaveAttribute(
        "aria-current",
        "page",
    );
    await page.keyboard.press("Tab");
    await expect(tree(page).locator(":focus")).toHaveCount(0);
});

test("the arrows move, open and close; Home, End and a letter jump", async ({ page }) => {
    await open(page);
    await item(page, "Your first appointment").focus();
    await page.keyboard.press("ArrowDown");
    await expect(item(page, "Clinics")).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(item(page, "Clinics")).toHaveAttribute("aria-expanded", "true");
    await expect(item(page, "Physiotherapy")).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(item(page, "Physiotherapy")).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await expect(item(page, "Clinics")).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await expect(item(page, "Clinics")).toHaveAttribute("aria-expanded", "false");
    await expect(item(page, "Physiotherapy")).toBeHidden();
    await page.keyboard.press("ArrowDown");
    await expect(item(page, "Accessibility")).toBeFocused();
    await page.keyboard.press("End");
    await expect(item(page, "Contact us")).toBeFocused();
    await page.keyboard.press("Home");
    await expect(item(page, "Getting started")).toBeFocused();
    await page.keyboard.press("a");
    await expect(item(page, "Accessibility")).toBeFocused();
});

test("Enter follows the item's link and makes it the current page", async ({ page }) => {
    await open(page);
    await item(page, "Contact us").focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#contact-us$/);
    await expect(page.getByRole("heading", { level: 2 })).toHaveText("Contact us");
    await expect(tree(page).getByRole("link", { name: "Contact us" })).toHaveAttribute(
        "aria-current",
        "page",
    );
    await expect(item(page, "Contact us")).toHaveAttribute("tabindex", "0");
    await expect(item(page, "Your first appointment")).toHaveAttribute("tabindex", "-1");
});

test("an open branch is named by its own link, not by the pages inside it", async ({ page }) => {
    await open(page);
    await expect(item(page, "Getting started")).toHaveAccessibleName("Getting started");
    await expect(item(page, "Registering")).toHaveAccessibleName("Registering");
});

test("the pointer opens a branch without following it, and follows a link", async ({ page }) => {
    await open(page);
    await item(page, "Clinics").locator(":scope > .tree-nav-demo-toggle").click();
    await expect(item(page, "Clinics")).toHaveAttribute("aria-expanded", "true");
    await expect(page).not.toHaveURL(/#clinics$/);
    await tree(page).getByRole("link", { name: "Dietetics" }).click();
    await expect(page).toHaveURL(/#dietetics$/);
    await expect(page.getByText("In: Clinics › Dietetics")).toBeVisible();
});

test("no axe violations, and no horizontal scroll at 320px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await open(page);
    await item(page, "Clinics").locator(":scope > .tree-nav-demo-toggle").click();
    const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        // An open branch is named by its own link, not by the pages nested in it: see accessibility.spec.ts.
        .disableRules(["label-content-name-mismatch"])
        .analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
    expect(
        await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0);
});
