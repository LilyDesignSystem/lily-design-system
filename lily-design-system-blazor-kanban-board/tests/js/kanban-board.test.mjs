// Behaviour tests for previewDrags in KanbanBoard.razor.js (tasks.md P108-T1), against a DOM. Its scrolling is tested in shared/.
// Run: bin/test-blazor-modules lily-design-system-blazor-kanban-board
import assert from "node:assert/strict";
import { test } from "node:test";

import { openPage } from "../../../shared/blazor-module-page.mjs";

const module = await import("../../KanbanBoard.razor.js");

test("shows a dragged card's own text as its picture, once however many boards there are", async () => {
    openPage(
        undefined,
        '<div class="kanban-board"><table><tr><td data-kanban-drag-preview="Write the report"><b>x</b></td><td id="plain"></td></tr></table></div>',
    );
    module.previewDrags();
    module.previewDrags();
    const pictures = [];
    const drag = (target) => {
        const event = new Event("dragstart", { bubbles: true });
        event.dataTransfer = {
            setDragImage: (picture) =>
                pictures.push([
                    picture.className,
                    picture.textContent,
                    picture.parentElement.className,
                ]),
        };
        target.dispatchEvent(event);
    };
    drag(document.querySelector("b"));
    assert.deepEqual(pictures, [["kanban-board-drag-preview", "Write the report", "kanban-board"]]);
    drag(document.getElementById("plain"));
    assert.equal(pictures.length, 1);
    await new Promise((resolve) => setTimeout(resolve, 5));
    assert.equal(document.querySelector(".kanban-board-drag-preview"), null);
});
