import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Live regions inside bars and menus (tasks.md P75-T5). Badge, StatusLight, Loading, ProgressSpinner, Timer and
// TimerButton render their own status, timer or live region. Measured with axe in 2026-12: directly in a tool-bar each
// passes aria-required-children (a toolbar requires no particular children); inside a menu-item or a tab each passes;
// as a direct child of a menu or a tablist anything that is not an item fails, live or not. So no shared announcer is
// needed: the rule is where the status goes (spec/accessibility, "Live regions in bars and menus").

const ruleFor = async (page: import("@playwright/test").Page, testId: string) =>
    (
        await new AxeBuilder({ page })
            .include(`[data-testid="${testId}"]`)
            .withRules(["aria-required-children", "aria-allowed-role", "aria-prohibited-attr"])
            .analyze()
    ).violations.map((v) => v.id);

test("live regions directly in a tool bar, and inside menu items and tabs, pass axe", async ({
    page,
}) => {
    await page.goto("/demos/live-regions-in-bars");
    await page.waitForLoadState("networkidle");
    // Each status really is where the test says: six in the tool bar, five in menu items, three in tabs.
    await expect(
        page.locator(
            '[data-testid="in-tool-bar"] > [role="status"], [data-testid="in-tool-bar"] > [role="timer"], [data-testid="in-tool-bar"] > [aria-live]',
        ),
    ).toHaveCount(6);
    await expect(
        page.locator(
            '[data-testid="in-menu-item"] > [role="menuitem"] [role="status"], [data-testid="in-menu-item"] > [role="menuitem"] [role="timer"]',
        ),
    ).toHaveCount(5);
    await expect(page.locator('[data-testid="in-tab"] > [role="tab"] [role="status"]')).toHaveCount(
        3,
    );
    for (const id of ["in-tool-bar", "in-menu-item", "in-tab"]) {
        expect(await ruleFor(page, id), id).toEqual([]);
    }
});

test("the same status as a direct child of the menu fails, so the check above is live", async ({
    page,
}) => {
    await page.goto("/demos/live-regions-in-bars");
    // Wait for hydration: a node moved before it finishes is removed by it, and axe would see nothing.
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => {
        const menu = document.querySelector('[data-testid="in-menu-item"]')!;
        menu.append(menu.querySelector(".badge")!);
    });
    await expect(page.locator('[data-testid="in-menu-item"] > .badge')).toHaveCount(1);
    expect(await ruleFor(page, "in-menu-item")).toContain("aria-required-children");
});
