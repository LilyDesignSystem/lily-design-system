// Moving a card by touch (tasks.md P81-T1, spec §16). Native drag and drop does not start from a touch on most phones,
// so the Move button is the touch way to move a card: a board that is not read-only warns, in development, when
// labels.moveButton is missing.
import { mount, type VueWrapper } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import KanbanBoard from "./KanbanBoard.vue";
import type { KanbanCard, KanbanColumn } from "./KanbanBoard.vue";
import { resetDevWarnings } from "./dev-warning";

const columns: KanbanColumn[] = [
    { id: "todo", title: "To do" },
    { id: "done", title: "Done" },
];
const cards: KanbanCard[] = [{ id: "a", title: "Write the report", columnId: "todo" }];
const labels = { moveButton: (card: KanbanCard) => `Move ${card.title}` };

const wrappers: VueWrapper<any>[] = [];

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
    resetDevWarnings();
    warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
    while (wrappers.length) wrappers.pop()!.unmount();
    document.body.innerHTML = "";
    warn.mockRestore();
});

const moveWarnings = () =>
    warn.mock.calls.filter((call: unknown[]) => String(call[0]).includes("labels.moveButton"));

describe("moving a card by touch (§16)", () => {
    test("a board that can move cards warns when labels.moveButton is missing", () => {
        wrappers.push(
            mount(KanbanBoard, {
                props: { label: "Sprint board", columns, cards },
                attachTo: document.body,
            }),
        );
        expect(moveWarnings()).toHaveLength(1);
        expect(String(moveWarnings()[0][0])).toContain("touch");
    });

    test("a read-only board does not warn", () => {
        wrappers.push(
            mount(KanbanBoard, {
                props: { label: "Sprint board", columns, cards, readonly: true },
                attachTo: document.body,
            }),
        );
        expect(moveWarnings()).toHaveLength(0);
    });

    test("a board with labels.moveButton does not warn, and each card has a named Move button", () => {
        wrappers.push(
            mount(KanbanBoard, {
                props: { label: "Sprint board", columns, cards, labels },
                attachTo: document.body,
            }),
        );
        expect(moveWarnings()).toHaveLength(0);
        const button = document.querySelector(".kanban-board-move-button");
        expect(button?.getAttribute("aria-label")).toBe("Move Write the report");
    });
});
