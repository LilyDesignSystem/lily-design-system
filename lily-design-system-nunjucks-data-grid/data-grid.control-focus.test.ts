// @vitest-environment jsdom
/* A control inside a cell keeps the focus when the table is drawn anew (spec §8.178, tasks.md P89-T1h). */
import { beforeEach, describe, expect, test } from "vitest";

import { DataGrid, type DataGridColumn, type DataGridRow } from "./data-grid.js";

if (!customElements.get("data-grid")) customElements.define("data-grid", DataGrid);
beforeEach(() => document.body.replaceChildren());

describe("DataGrid — focus on a control inside a cell (§8.178, tasks.md P89-T1h)", () => {
    const ROWS: DataGridRow[] = [
        { id: "a", name: "Ann", dose: 1 },
        { id: "b", name: "Bo", dose: 2 },
        { id: "c", name: "Cy", dose: 3 },
    ];
    let locked = false;
    const COLS: DataGridColumn[] = [
        { id: "name", header: "Name", sortable: true, resizable: true, movable: true },
        {
            id: "dose",
            header: "Dose",
            sortable: true,
            cell: ({ row }) => {
                const span = document.createElement("span");
                span.innerHTML = "<a href='#x'>Open</a> <button type='button'><b>Call</b></button>";
                span.querySelector("button")!.disabled = locked && row.id === "b";
                return span;
            },
        },
    ];
    const grid = () => document.querySelector<DataGrid>("data-grid")!;
    const find = <T extends HTMLElement>(selector: string) => grid().querySelector<T>(selector)!;
    const cell = (row: number, col: number) => find(`[data-row="${row}"][data-col="${col}"]`);
    const sortButton = (col: number) =>
        cell(-1, col).querySelector<HTMLElement>(".data-grid-sort-button")!;
    /** What a mouse does in Chromium and Firefox: the control takes the focus, then the click comes. */
    const press = (el: HTMLElement) => {
        el.focus();
        el.click();
    };

    function mount(more: Partial<DataGrid> = {}) {
        locked = false;
        const el = document.createElement("data-grid") as DataGrid;
        Object.assign(el, {
            label: "G",
            columns: COLS,
            rows: ROWS,
            rowId: (row: DataGridRow) => String(row.id),
            selectionMode: "multiple",
            warnMissingLabels: false,
            ...more,
        });
        document.body.append(el);
    }

    test("§8.178 a click on a sort button or a checkbox leaves the focus on it", () => {
        mount();
        for (const control of [
            () => sortButton(1),
            () => sortButton(2),
            () => cell(-1, 0).querySelector("input")!,
            () => cell(1, 0).querySelector("input")!,
        ]) {
            const old = control();
            press(old);
            expect(old.isConnected).toBe(false); // drawn anew
            expect(document.activeElement).toBe(control());
        }
    });

    test("§8.178 the resize handle keeps the focus, so it can be pressed again", () => {
        mount();
        const handle = () => find(".data-grid-resize-handle");
        handle().focus();
        const before = Number(handle().getAttribute("aria-valuenow"));
        for (const times of [1, 2, 3]) {
            document.activeElement!.dispatchEvent(
                new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
            );
            expect(document.activeElement).toBe(handle());
            expect(Number(handle().getAttribute("aria-valuenow"))).toBe(before + 16 * times);
        }
    });

    test("§8.178 new rows leave the focus on the same control of the same record", () => {
        mount();
        cell(1, 2).querySelector("button")!.focus();
        grid().rows = ROWS.map((row) => ({ ...row }));
        expect(document.activeElement).toBe(cell(1, 2).querySelector("button"));
        expect(cell(1, 2).getAttribute("data-grid-entered")).toBe("true");
        // A plain table has no active cell: the control is found by its record and column alone.
        document.body.replaceChildren();
        mount({ mode: "table" });
        cell(1, 2).querySelector("button")!.focus();
        grid().rows = [ROWS[2], ROWS[0], ROWS[1]];
        expect(document.activeElement).toBe(cell(2, 2).querySelector("button"));
        sortButton(1).focus();
        grid().columns = [COLS[1], COLS[0]];
        expect(document.activeElement).toBe(sortButton(2));
    });

    test("§8.178 when the control has gone, the grid's active cell has the focus", () => {
        mount();
        cell(1, 2).querySelector("button")!.focus();
        locked = true;
        grid().rows = ROWS.map((row) => ({ ...row }));
        expect(document.activeElement).toBe(cell(1, 2));
        locked = false;
        grid().rows = ROWS.map((row) => ({ ...row }));
        cell(1, 2).querySelector("button")!.focus();
        grid().rows = [ROWS[0], ROWS[2]];
        expect(document.activeElement).toBe(cell(1, 2));
        sortButton(1).focus();
        grid().columns = [COLS[1]];
        expect(document.activeElement).toBe(cell(-1, 1));
        // Nothing has the focus, so nothing takes it.
        (document.activeElement as HTMLElement).blur();
        grid().rows = ROWS;
        expect(document.activeElement).toBe(document.body);
    });
});
