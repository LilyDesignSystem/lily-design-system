import { test, expect, type Page } from "@playwright/test";

// tasks.md P88-T1 (§8.180 to §8.182) in a real browser, with a server that takes a while: what is on screen and what is said
// while the rows are on their way, and where the focus is when they arrive.

const grid = (page: Page) => page.getByRole("grid", { name: "Patients" });
const firstName = (page: Page) => page.locator(".data-table-body .data-table-td").first();
const said = (page: Page) => page.locator(".data-grid-status");
const loaded = (page: Page) => expect(grid(page)).not.toHaveAttribute("aria-busy", "true");

test.beforeEach(async ({ page }) => {
    await page.goto("/?server");
    await expect(page.getByText("Page 1 of 5 (23 rows)")).toBeVisible();
    await expect(grid(page)).toHaveAttribute("aria-rowcount", "24");
});

test("the pager reaches the last page and keeps the focus", async ({ page }) => {
    const next = page.getByRole("button", { name: "Next page" });
    for (let i = 0; i < 3; i++) {
        await next.focus();
        await page.keyboard.press("Enter");
        await loaded(page);
        await expect(next).toBeFocused();
    }
    await page.keyboard.press("Enter");
    await expect(page.getByText("Page 5 of 5 (23 rows)")).toBeVisible();
    await loaded(page);
    await expect(page.locator(".data-table-body .data-table-row")).toHaveCount(3);
    await expect(page.locator(".data-table-body .data-table-row").last()).toHaveAttribute(
        "aria-rowindex",
        "24",
    );
});

test("a sort shows the server's order and keeps the focus on the header's button", async ({
    page,
}) => {
    const name = page.getByRole("button", { name: "Name" });
    await name.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("columnheader", { name: "Name" })).toHaveAttribute(
        "aria-sort",
        "ascending",
    );
    await expect(firstName(page)).toHaveText("Ann 0");
    await loaded(page);
    await page.keyboard.press("Enter");
    await expect(firstName(page)).toHaveText("Gwen 9");
    await expect(name).toBeFocused();
});

test("a search says the count only when its rows are here, and an answer to an earlier search is not shown", async ({
    page,
}) => {
    const search = page.getByRole("searchbox", { name: "Search" });
    await search.focus();
    await page.keyboard.type("ff", { delay: 60 });
    await expect(grid(page)).toHaveAttribute("aria-busy", "true");
    await expect(said(page)).toHaveText("");
    await expect(said(page)).toHaveText("Page 1 of 1 (3 rows)");
    await expect(search).toBeFocused();
    await expect(page.locator(".data-table-body .data-table-row")).toHaveCount(3);
    // The slower answer to "f" would be here by now.
    await page.waitForTimeout(800);
    await expect(page.locator(".data-table-body .data-table-row")).toHaveCount(3);
    await expect(said(page)).toHaveText("Page 1 of 1 (3 rows)");
});
