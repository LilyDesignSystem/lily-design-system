import { test, expect, type Page } from "@playwright/test";

// Move a card by touch (tasks.md P81-T1, the kanban-board spec §16). Native drag and drop does not start from a touch on
// most phones, so the board's Move button is the touch path: a tap opens the card's "Move to" list and a tap on a column
// moves the card. Runs with touch emulation in Chromium and, as the webkit-touch project, on a phone-sized WebKit. The move's
// announcement is not checked yet: the published 0.8.3 replaces it with the search count, fixed in the source on
// 2026-12-13 and checked here after the next release.

test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

/** The title of the column a card is in, from its cell's position in the row. */
async function columnOf(page: Page, title: string): Promise<string> {
    return page.evaluate((title) => {
        const cell = Array.from(
            document.querySelectorAll(".kanban-table-body .kanban-table-td"),
        ).find((td) => td.textContent?.includes(title) && !td.querySelector("[role=listbox]")) as
            HTMLTableCellElement | undefined;
        if (!cell) throw new Error(`no cell for ${title}`);
        const header = document.querySelectorAll(".kanban-table-head .kanban-table-th")[
            cell.cellIndex
        ];
        return header?.textContent ?? "";
    }, title);
}

test.beforeEach(async ({ page }) => {
    await page.goto("/task-board");
    await page.waitForLoadState("networkidle");
});

test("a tap on the Move button, then on a column, moves the card", async ({ page }) => {
    expect(await columnOf(page, "Book the meeting room")).toContain("To do");

    const move = page.getByRole("button", { name: "Move Book the meeting room" });
    const box = await move.boundingBox();
    expect(box && box.width >= 24 && box.height >= 24).toBe(true); // WCAG 2.5.8
    await move.tap();
    await expect(move).toHaveAttribute("aria-expanded", "true");

    await page.getByRole("listbox").getByRole("option", { name: "Done" }).tap();
    expect(await columnOf(page, "Book the meeting room")).toContain("Done");
});

test("every movable card has a named Move button", async ({ page }) => {
    for (const title of ["Book the meeting room", "Write the agenda", "Send the minutes"]) {
        await expect(page.getByRole("button", { name: `Move ${title}` })).toBeVisible();
    }
});
