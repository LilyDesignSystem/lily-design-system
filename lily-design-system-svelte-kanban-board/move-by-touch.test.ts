// Moving a card by touch (tasks.md P81-T1, spec §16). Native drag and drop does not start from a touch on most phones,
// so the Move button is the touch way to move a card: a board that is not read-only warns, in development, when
// labels.moveButton is missing. The button itself is exercised in KanbanBoard.test.ts (§8.11).
import { render } from "@testing-library/svelte";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import KanbanBoard from "./KanbanBoard.svelte";
import type { KanbanCard, KanbanColumn } from "./KanbanBoard.svelte";
import { resetDevWarnings } from "./dev-warning";

const columns: KanbanColumn[] = [
    { id: "todo", title: "To do" },
    { id: "done", title: "Done" },
];
const cards: KanbanCard[] = [{ id: "a", title: "Write the report", columnId: "todo" }];

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
    resetDevWarnings();
    warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => warn.mockRestore());

const moveWarnings = () =>
    warn.mock.calls.filter((call: unknown[]) => String(call[0]).includes("labels.moveButton"));

describe("moving a card by touch (§16)", () => {
    test("a board that can move cards warns when labels.moveButton is missing", () => {
        render(KanbanBoard, { props: { label: "Sprint board", columns, cards } });
        expect(moveWarnings()).toHaveLength(1);
        expect(String(moveWarnings()[0][0])).toContain("touch");
    });

    test("a read-only board does not warn", () => {
        render(KanbanBoard, { props: { label: "Sprint board", columns, cards, readonly: true } });
        expect(moveWarnings()).toHaveLength(0);
    });

    test("a board with labels.moveButton does not warn, and each card has a named Move button", () => {
        const { container } = render(KanbanBoard, {
            props: {
                label: "Sprint board",
                columns,
                cards,
                labels: { moveButton: (card: KanbanCard) => `Move ${card.title}` },
            },
        });
        expect(moveWarnings()).toHaveLength(0);
        const button = container.querySelector(".kanban-board-move-button");
        expect(button?.getAttribute("aria-label")).toBe("Move Write the report");
    });
});
