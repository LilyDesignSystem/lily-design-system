// Moving a card by touch (tasks.md P81-T1, spec §16). Native drag and drop does not start from a touch on most phones,
// so the Move button is the touch way to move a card: a board that is not read-only warns, in development, when
// messages.moveButton is missing. The button itself is exercised in KanbanBoard.test.ts (§8.11).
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
    warn.mock.calls.filter((call: unknown[]) => String(call[0]).includes("messages.moveButton"));

describe("moving a card by touch (§16)", () => {
    test("a board that can move cards warns when messages.moveButton is missing", () => {
        render(KanbanBoard, { props: { label: "Sprint board", columns, cards } });
        expect(moveWarnings()).toHaveLength(1);
        expect(String(moveWarnings()[0][0])).toContain("touch");
    });

    test("a read-only board does not warn", () => {
        render(KanbanBoard, { props: { label: "Sprint board", columns, cards, readonly: true } });
        expect(moveWarnings()).toHaveLength(0);
    });

    test("a board with messages.moveButton does not warn, and each card has a named Move button", () => {
        const { container } = render(KanbanBoard, {
            props: {
                label: "Sprint board",
                columns,
                cards,
                messages: { moveButton: (card: KanbanCard) => `Move ${card.title}` },
            },
        });
        expect(moveWarnings()).toHaveLength(0);
        const button = container.querySelector(".kanban-board-move-button");
        expect(button?.getAttribute("aria-label")).toBe("Move Write the report");
    });
});

describe("a move keeps its announcement (found by P81-T1)", () => {
    const searchLabels = {
        moveButton: (card: KanbanCard) => `Move ${card.title}`,
        searchAnnouncement: (matched: number, total: number) => `${matched} of ${total} match`,
    };

    test("a change of cards does not announce the search count; a change of search does", async () => {
        const { rerender, container } = render(KanbanBoard, {
            props: { label: "Sprint board", columns, cards, messages: searchLabels },
        });
        const status = () => container.querySelector(".kanban-board-status")?.textContent ?? "";
        await rerender({
            cards: [...cards, { id: "b", title: "Read the notes", columnId: "done" }],
        });
        expect(status()).not.toContain("match");
        await rerender({ search: "notes" });
        expect(status()).toContain("1 of 2 match");
    });
});
