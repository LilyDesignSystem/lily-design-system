import { test, expect, type Page } from "@playwright/test";

// Lists and loading (tasks.md P96-T25, the Roadmaps tracker's "Lists and loading"): one status message for the list through
// loading, loaded and empty; placeholders hidden from screen readers, in the caller's count and columns; a single-link card
// beside an item whose actions keep their own targets; a table row and its narrow card.

async function open(page: Page) {
    await page.goto("/lists-and-loading");
    await page.waitForLoadState("networkidle");
    return page.locator(".loading-list");
}

test("one status message for the list, through loading, loaded and empty", async ({ page }) => {
    const list = await open(page);
    const live = list.locator("[role=status], [role=alert], [aria-live]");
    await expect(live).toHaveCount(1);
    await expect(live).toHaveText("Loading roadmaps.");
    await expect(list.locator(".loading-list-placeholder")).toHaveCount(6);
    // The placeholders are hidden from the accessibility tree.
    await expect(list.getByRole("listitem")).toHaveCount(0);
    await expect(list).toHaveAttribute("data-columns", "3");

    await page.getByRole("radio", { name: "Loaded" }).check();
    await expect(live).toHaveCount(1);
    await expect(live).toHaveText("3 roadmaps loaded.");
    await expect(list.getByRole("list", { name: "Roadmaps" }).getByRole("listitem")).toHaveCount(3);

    await page.getByRole("radio", { name: "Empty" }).check();
    await expect(live).toHaveCount(1);
    await expect(live).toHaveText("There are no roadmaps yet.");
    await expect(list.getByRole("heading", { name: "There are no roadmaps yet" })).toBeVisible();
    await list.getByRole("button", { name: "Create a roadmap" }).click();
    await expect(page.locator(".lists-and-loading-acted")).toHaveAttribute("data-acted", "create");
});

test("placeholders and loaded cards share the caller's columns", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const list = await open(page);
    const tops = async (sel: string) =>
        list
            .locator(sel)
            .evaluateAll((els) =>
                els.slice(0, 4).map((e) => Math.round(e.getBoundingClientRect().top)),
            );
    const p = await tops(".loading-list-placeholder");
    expect(p[0]).toBe(p[1]);
    expect(p[1]).toBe(p[2]);
    expect(p[3]).toBeGreaterThan(p[0]);
    await page.getByRole("radio", { name: "Loaded" }).check();
    const items = await tops(".loading-list-item");
    expect(items[0]).toBe(items[2]);
});

// A real pointer at the middle of some text: Playwright's own click refuses text that a stretched link covers.
async function clickOn(page: Page, text: string) {
    await page.getByText(text).scrollIntoViewIfNeeded();
    const box = (await page.getByText(text).boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
}

test("a single-link card is one target; an item with actions keeps them apart", async ({
    page,
    browserName,
}) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await open(page);
    await clickOn(page, "Health visiting and school nursing records in one place.");
    await expect(page).toHaveURL(/#rm-103$/);

    await clickOn(page, "Routine check-ups booked online.");
    await expect(page).toHaveURL(/#rm-103$/);
    await page.getByRole("button", { name: "Edit Dental services" }).click();
    await expect(page.locator(".lists-and-loading-acted")).toHaveAttribute(
        "data-acted",
        "edit rm-104",
    );
    await expect(page).toHaveURL(/#rm-103$/);

    const link = page.getByRole("link", { name: "Dental services" });
    await link.focus();
    // WebKit follows the macOS default: Tab skips buttons and links unless "Press Tab to highlight each item" is on, and
    // Option+Tab reaches them.
    const tab = browserName === "webkit" ? "Alt+Tab" : "Tab";
    await page.keyboard.press(tab);
    await expect(page.getByRole("button", { name: "Edit Dental services" })).toBeFocused();
    await page.keyboard.press(tab);
    await expect(page.getByRole("button", { name: "Move Dental services" })).toBeFocused();
});

test("a table row on a wide screen is a card on a narrow one", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await open(page);
    const table = page.getByRole("table", { name: "Roadmap leads" });
    const cards = page.getByRole("list", { name: "Roadmap leads" });
    await expect(table).toBeVisible();
    await expect(cards).toHaveCount(0);
    // One form in the DOM, not two with one hidden by CSS (tasks.md P96-T36).
    const wrapper = page.locator(".record-table").first();
    await expect(wrapper).toHaveAttribute("data-view", "table");
    await expect(wrapper.locator(".record-table-cards")).toHaveCount(0);
    const row = table.getByRole("row").filter({ hasText: "Cancer services" });
    await expect(row.getByRole("rowheader")).toHaveText("Cancer services");
    await expect(row.getByRole("cell").first()).toHaveText("Alys Morgan");

    await page.setViewportSize({ width: 320, height: 900 });
    await expect(table).toHaveCount(0);
    await expect(cards).toBeVisible();
    await expect(wrapper).toHaveAttribute("data-view", "cards");
    await expect(wrapper.locator("table")).toHaveCount(0);
    const card = cards.getByRole("listitem").filter({ hasText: "Cancer services" });
    await expect(
        card.getByRole("heading", { name: "Cancer services" }).getByRole("link"),
    ).toHaveAttribute("href", "#rm-101");
    await expect(card.locator("dt", { hasText: "Lead" }).locator("+ dd")).toHaveText("Alys Morgan");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        320,
    );
});

test("with every stylesheet off, each record is shown once, and a focused link keeps its row", async ({
    page,
}) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await open(page);
    // Stylesheets off, as in a reader mode or a page whose CSS failed: nothing hides a second copy.
    await page.evaluate(() => {
        for (const sheet of document.styleSheets) sheet.disabled = true;
    });
    const wrapper = page.locator(".record-table").first();
    await expect(wrapper.getByText("Cancer services", { exact: true })).toHaveCount(1);
    await wrapper.getByRole("link", { name: "Cardiac care" }).focus();
    await page.setViewportSize({ width: 320, height: 900 });
    await expect(wrapper).toHaveAttribute("data-view", "cards");
    await expect(wrapper.getByText("Cancer services", { exact: true })).toHaveCount(1);
    await expect(
        wrapper.locator(".record-table-card").getByRole("link", { name: "Cardiac care" }),
    ).toBeFocused();
});

test("an open row stays open, and focus stays on the same button, as the table becomes cards and back (P85-T12)", async ({
    page,
}) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await open(page);
    const table = page.getByRole("table", { name: "Roadmap work" });
    const cards = page.getByRole("list", { name: "Roadmap work" });
    const button = (name: string) => page.getByRole("button", { name, exact: true });
    const details = page.getByText("Cardiac care has 9 items.");

    await expect(details).toHaveCount(0);
    await expect(button("Details of Cardiac care")).toHaveAttribute("aria-expanded", "false");
    await button("Details of Cardiac care").press("Enter");
    await expect(button("Details of Cardiac care")).toHaveAttribute("aria-expanded", "true");
    await expect(details).toBeVisible();
    const shown = await button("Details of Cardiac care").getAttribute("aria-controls");
    await expect(page.locator(`[id="${shown}"]`)).toContainText("Cardiac care has 9 items.");
    // The details are the next row, across the whole table.
    await expect(table.getByRole("row").nth(3)).toContainText("Cardiac care has 9 items.");

    await button("Edit Cardiac care").focus();
    await page.setViewportSize({ width: 320, height: 900 });
    await expect(table).toHaveCount(0);
    const card = cards.getByRole("listitem").filter({ hasText: "Cardiac care" });
    await expect(card).toContainText("Cardiac care has 9 items.");
    await expect(button("Details of Cardiac care")).toHaveAttribute("aria-expanded", "true");
    await expect(button("Details of Cancer services")).toHaveAttribute("aria-expanded", "false");
    // One set of buttons, and focus on the same one.
    await expect(button("Edit Cardiac care")).toHaveCount(1);
    await expect(button("Edit Cardiac care")).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        320,
    );

    // From inside the details too.
    const link = card.getByRole("link", { name: "See the items" });
    await link.focus();
    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(table.getByRole("link", { name: "See the items" })).toBeFocused();
    await button("Details of Cardiac care").press("Enter");
    await expect(details).toHaveCount(0);
});
