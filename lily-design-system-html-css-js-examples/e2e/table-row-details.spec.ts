import { test, expect } from "@playwright/test";

// A table row that opens its details beneath it (tasks.md P100-T10; recipes/table/row-details.html). axe runs over this page
// in accessibility.spec.ts.
test.beforeEach(async ({ page }) => {
    await page.goto("/table-row-details.html");
    await page.waitForFunction(() => {
        const link = document.querySelector(
            "link[data-lily-theme-picker]",
        ) as HTMLLinkElement | null;
        return link !== null && link.sheet !== null;
    });
});

test("each button names its row and says whether it is open", async ({ page }) => {
    await expect(
        page.getByRole("button", { name: "Details of Physiotherapy", expanded: true }),
    ).toBeVisible();
    await expect(
        page.getByRole("button", { name: "Details of Eye test", expanded: false }),
    ).toBeVisible();
    // A closed row is out of the accessibility tree: the header, two rows and the open details.
    await expect(page.getByRole("row")).toHaveCount(4);
});

test("Enter and Space open and close the row after the button, and the focus stays on it", async ({
    page,
}) => {
    const button = page.getByRole("button", { name: "Details of Eye test" });
    const details = page.locator("#appointment-2-details");
    await button.focus();
    await page.keyboard.press("Enter");
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(details).toBeVisible();
    await expect(button).toBeFocused();
    await page.keyboard.press("Space");
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(details).toBeHidden();
    await expect(button).toBeFocused();
    // The details are the next row, so they are what is read next.
    expect(await button.evaluate((el) => el.closest("tr")!.nextElementSibling!.id)).toBe(
        "appointment-2-details",
    );
});

for (const width of [320, 1280]) {
    test(`the details span every column and the page does not scroll sideways at ${width}px`, async ({
        page,
    }) => {
        await page.setViewportSize({ width, height: 800 });
        const size = await page.evaluate(() => {
            const table = document.querySelector("main table") as HTMLTableElement;
            const cell = document.querySelector(
                "#appointment-1-details td",
            ) as HTMLTableCellElement;
            return {
                columns: table.tHead!.rows[0].cells.length,
                span: cell.colSpan,
                cell: cell.getBoundingClientRect().width,
                table: table.getBoundingClientRect().width,
                page: document.documentElement.scrollWidth,
                view: window.innerWidth,
            };
        });
        expect(size.span).toBe(size.columns);
        expect(Math.abs(size.cell - size.table)).toBeLessThanOrEqual(2);
        expect(size.page).toBeLessThanOrEqual(size.view);
    });
}
