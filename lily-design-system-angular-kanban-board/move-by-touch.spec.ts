// Moving a card by touch (tasks.md P81-T1, spec §16). Native drag and drop does not start from a touch on most phones,
// so the Move button is the touch way to move a card: a board that is not read-only warns, in development, when
// labels.moveButton is missing.
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { KanbanBoard, type KanbanCard, type KanbanColumn } from "./kanban-board.component";
import { resetDevWarnings } from "./dev-warning";

const columns: KanbanColumn[] = [
    { id: "todo", title: "To do" },
    { id: "done", title: "Done" },
];
const cards: KanbanCard[] = [{ id: "a", title: "Write the report", columnId: "todo" }];
const labels = { moveButton: (card: KanbanCard) => `Move ${card.title}` };

const fixtures: ComponentFixture<KanbanBoard>[] = [];
function mount(inputs: Record<string, unknown>): void {
    const fixture = TestBed.createComponent(KanbanBoard);
    fixture.componentRef.setInput("label", "Sprint board");
    fixture.componentRef.setInput("columns", columns);
    fixture.componentRef.setInput("cards", cards);
    for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
    fixture.detectChanges();
    document.body.appendChild(fixture.nativeElement);
    fixtures.push(fixture);
}

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
    resetDevWarnings();
    warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
    while (fixtures.length) {
        const f = fixtures.pop()!;
        f.nativeElement.remove();
        f.destroy();
    }
    warn.mockRestore();
});

const moveWarnings = () =>
    warn.mock.calls.filter((call: unknown[]) => String(call[0]).includes("labels.moveButton"));

describe("moving a card by touch (§16)", () => {
    test("a board that can move cards warns when labels.moveButton is missing", () => {
        mount({});
        expect(moveWarnings()).toHaveLength(1);
        expect(String(moveWarnings()[0][0])).toContain("touch");
    });

    test("a read-only board does not warn", () => {
        mount({ readonly: true });
        expect(moveWarnings()).toHaveLength(0);
    });

    test("a board with labels.moveButton does not warn, and each card has a named Move button", () => {
        mount({ labels });
        expect(moveWarnings()).toHaveLength(0);
        const button = document.querySelector(".kanban-board-move-button");
        expect(button?.getAttribute("aria-label")).toBe("Move Write the report");
    });
});

describe("a move keeps its announcement (found by P81-T1)", () => {
    const searchLabels = {
        moveButton: (card: KanbanCard) => `Move ${card.title}`,
        searchAnnouncement: (matched: number, total: number) => `${matched} of ${total} match`,
    };

    test("a change of cards does not announce the search count; a change of search does", () => {
        const fixture = TestBed.createComponent(KanbanBoard);
        fixture.componentRef.setInput("label", "Sprint board");
        fixture.componentRef.setInput("columns", columns);
        fixture.componentRef.setInput("cards", cards);
        fixture.componentRef.setInput("labels", searchLabels);
        fixture.detectChanges();
        const status = () =>
            (fixture.nativeElement as HTMLElement).querySelector(".kanban-board-status")
                ?.textContent ?? "";
        fixture.componentRef.setInput("cards", [
            ...cards,
            { id: "b", title: "Read the notes", columnId: "done" },
        ]);
        fixture.detectChanges();
        expect(status()).not.toContain("match");
        fixture.componentRef.setInput("search", "notes");
        fixture.detectChanges();
        expect(status()).toContain("1 of 2 match");
        fixture.destroy();
    });
});
