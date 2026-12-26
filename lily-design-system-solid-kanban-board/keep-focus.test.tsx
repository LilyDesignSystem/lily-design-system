/* New data leaves the focus where it is, and is shown (tasks.md P89-T1i). */
import { cleanup, render } from "./test-utils";
import { createSignal, flush } from "solid-js";
import { afterEach, describe, expect, test } from "vitest";

import { KanbanBoard, type KanbanCard } from "./KanbanBoard";

afterEach(cleanup);

/** The same data in new objects, as an app gets it from its server. */
const again = <T,>(data: T): T => structuredClone(data);
const FIELDS = [
    { id: "points", header: "Points", type: "number" as const, editable: true },
    { id: "note", header: "Note", editable: false },
];
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const text = (selector: string) => all(selector).map((el) => el.textContent!.trim());

/** Every control that can hold the focus still holds it, and is the same element, after `change`. */
function expectFocusKept(change: () => void) {
    const controls = all("button, a[href], input, select, [tabindex]");
    let held = 0;
    for (const control of controls) {
        control.focus();
        if (document.activeElement !== control) continue;
        held++;
        change();
        flush();
        expect(document.activeElement).toBe(control);
    }
    expect(held).toBeGreaterThan(5);
}

describe("KanbanBoard — focus when new data arrives (tasks.md P89-T1i)", () => {
    const COLUMNS = [
        { id: "todo", title: "To do" },
        { id: "done", title: "Done" },
    ];
    const CARDS: KanbanCard[] = [
        { id: "a", columnId: "todo", title: "Ann", values: { points: 3 } },
        { id: "b", columnId: "done", title: "Bo", href: "#bo", values: { points: 4 } },
    ];
    function mount() {
        const [columns, setColumns] = createSignal(COLUMNS);
        const [cards, setCards] = createSignal(CARDS);
        const [fields, setFields] = createSignal(FIELDS);
        render(() => (
            <KanbanBoard
                label="B"
                columns={columns()}
                cards={cards()}
                fields={fields()}
                labels={{
                    collapseColumn: (column) => `Collapse ${column.title}`,
                    addCard: (column) => `Add to ${column.title}`,
                    moveButton: (card) => `Move ${card.title}`,
                }}
                onFieldEdit={() => {}}
            />
        ));
        return { setColumns, setCards, setFields };
    }

    test("the focus stays on the control that has it", () => {
        const { setColumns, setCards, setFields } = mount();
        expectFocusKept(() => setCards(again));
        expectFocusKept(() => setColumns(again));
        expectFocusKept(() => setFields(again));
    });

    test("what is kept shows the new data", () => {
        const { setColumns, setCards, setFields } = mount();
        const button = all(".kanban-board-field-button")[0];
        setCards([
            {
                ...CARDS[0],
                title: "Anna",
                subtitle: "New",
                badges: ["Urgent"],
                flag: "Late",
                values: { points: 9, note: "Call" },
            },
            { ...CARDS[1], locked: true },
        ]);
        flush();
        expect(all(".kanban-board-field-button")[0]).toBe(button);
        expect(button.textContent).toBe("9");
        expect(text(".kanban-board-card-title")).toEqual(["Anna", "Bo"]);
        expect(text(".kanban-board-card-subtitle, .kanban-board-card-badge")).toEqual([
            "New",
            "Urgent",
        ]);
        expect(text(".kanban-board-card-flag")).toEqual(["Late"]);
        expect(text('[data-field="note"]')).toEqual(["Note Call"]);
        expect(all(".kanban-board-move-button")).toHaveLength(1);
        setCards(CARDS);
        flush();
        expect(all('[data-field="note"], .kanban-board-card-flag')).toHaveLength(0);
        setColumns([{ id: "todo", title: "Next" }, COLUMNS[1]]);
        setFields([{ ...FIELDS[0], header: "Size" }]);
        flush();
        expect(all(".kanban-table-head th")[0].textContent).toContain("Next");
        expect(text(".kanban-board-card-field-name")).toEqual(["Size", "Size"]);
        // Another card in the same cell.
        setCards([{ id: "c", columnId: "todo", title: "Cy", values: { points: 1 } }]);
        flush();
        expect(text(".kanban-board-card-title")).toEqual(["Cy"]);
        expect(text(".kanban-board-field-button")).toEqual(["1"]);
    });
});
