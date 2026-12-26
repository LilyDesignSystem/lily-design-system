import { test, expect } from "@playwright/test";

// Scrolling while dragging (tasks.md P81-T4). On a narrow window the board scrolls sideways; a card dragged and held
// near the board's right edge scrolls it, so a column out of view can be reached and the card dropped there. Chromium
// does this natively. WebKit and Firefox need the board's own edge scrolling (svelte-kanban-board).

test.use({ viewport: { width: 420, height: 800 } });

test("holding a dragged card at the board's edge scrolls it, and the card drops in a column that was out of view", async ({
    page,
}) => {
    await page.goto("/task-board");
    await page.waitForLoadState("networkidle");
    const board = page.locator(".kanban-board");
    expect(await board.evaluate((b) => b.scrollWidth > b.clientWidth)).toBe(true);
    expect(await board.evaluate((b) => b.scrollLeft)).toBe(0);

    const title = page.locator(".kanban-board-card-title", { hasText: "Book the meeting room" });
    // A wrapped inline title has a gap between the lines. The centre of the
    // bounding box can start text selection there instead of a native drag.
    await title.scrollIntoViewIfNeeded();
    const from = await title.evaluate((el) => {
        const line = el.getClientRects()[0];
        const x = line.left + Math.min(10, line.width / 2);
        const y = line.top + line.height / 2;
        return { x, y, hit: el.contains(document.elementFromPoint(x, y)) };
    });
    expect(from.hit).toBe(true);
    const edge = (await board.boundingBox())!;
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(from.x + 20, from.y, { steps: 5 });
    const card = page.locator('.kanban-table-td[data-card-id="c1"]');
    await expect(card).toHaveAttribute("data-dragging", "");
    // dragover repeats as the pointer moves; each one near the edge scrolls a step.
    const atEnd = () => board.evaluate((b) => b.scrollLeft + b.clientWidth >= b.scrollWidth - 1);
    for (let i = 0; i < 150 && !(await atEnd()); i++) {
        await page.mouse.move(edge.x + edge.width - 4 - (i % 2), from.y);
        await page.waitForTimeout(20);
    }
    expect(await atEnd()).toBe(true);

    const done = page.locator(".kanban-table-body .kanban-table-td").nth(2);
    const target = (await done.boundingBox())!;
    await page.mouse.move(target.x + target.width / 2, target.y + target.height / 2, { steps: 5 });
    // Entering the cell and receiving dragover can take separate pointer moves.
    await page.mouse.move(target.x + target.width / 2 + 1, target.y + target.height / 2);
    await expect(done).toHaveAttribute("data-drop-target", "");
    await page.mouse.up();
    await expect(card).not.toHaveAttribute("data-dragging", "");
    await expect
        .poll(() =>
            page.evaluate(() => {
                const cell = document.querySelector(
                    '.kanban-table-td[data-card-id="c1"]',
                ) as HTMLTableCellElement;
                return document.querySelectorAll(".kanban-table-head .kanban-table-th")[
                    cell.cellIndex
                ]?.textContent;
            }),
        )
        .toContain("Done");
});
