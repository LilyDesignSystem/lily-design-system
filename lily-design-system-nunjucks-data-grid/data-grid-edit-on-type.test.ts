// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from "vitest";

import { DataGrid } from "./data-grid.js";
import type { DataGridColumn } from "./data-grid.js";

if (!customElements.get("data-grid")) customElements.define("data-grid", DataGrid);

// editOnType (tasks.md P80-T3): a printable key on a focused cell of an editable text column opens the editor with that
// key as its draft, a key an input method is composing opens it empty and is left to the input method, and type-ahead
// is off for the column. The real-browser check, with composed text, is the Svelte package's e2e/edit-on-type.spec.ts.

afterEach(() => document.body.replaceChildren());

function setup(columns: DataGridColumn[]) {
    const onCellEdit = vi.fn();
    const grid = document.createElement("data-grid") as DataGrid;
    grid.setAttribute("label", "Patients");
    grid.columns = columns;
    grid.rows = [
        { name: "Ann", age: 30 },
        { name: "Bob", age: 40 },
    ] as never;
    Object.assign(grid, { onCellEdit, warnMissingLabels: false });
    document.body.append(grid);
    const cell = (row: number, col: number) =>
        grid.querySelector<HTMLElement>(`.data-table-body [data-row="${row}"][data-col="${col}"]`)!;
    const editor = () => grid.querySelector<HTMLInputElement>(".data-grid-cell-editor");
    return { onCellEdit, cell, editor };
}

const press = (el: HTMLElement, init: KeyboardEventInit) => {
    const event = new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init });
    el.dispatchEvent(event);
    return event;
};

const NAME: DataGridColumn = { id: "name", header: "Name", editable: true, editOnType: true };
const AGE: DataGridColumn = {
    id: "age",
    header: "Age",
    editable: true,
    editor: "number",
    editOnType: true,
};

describe("DataGrid editOnType (P80-T3)", () => {
    test("a letter opens the editor with that letter, the caret after it; the value arrives once", () => {
        const { onCellEdit, cell, editor } = setup([NAME]);
        cell(0, 0).focus();
        expect(press(cell(0, 0), { key: "B" }).defaultPrevented).toBe(true);
        const input = editor()!;
        expect(input.value).toBe("B");
        expect(document.activeElement).toBe(input);
        expect([input.selectionStart, input.selectionEnd]).toEqual([1, 1]);
        input.value = "Bea";
        input.dispatchEvent(new Event("input", { bubbles: true }));
        press(input, { key: "Enter" });
        expect(onCellEdit).toHaveBeenCalledTimes(1);
        expect(onCellEdit.mock.calls[0][0]).toMatchObject({
            columnId: "name",
            value: "Bea",
            previous: "Ann",
        });
    });

    test("a key an input method is composing opens the editor empty and is not prevented", () => {
        const { cell, editor } = setup([NAME]);
        cell(0, 0).focus();
        expect(press(cell(0, 0), { key: "Process" }).defaultPrevented).toBe(false);
        expect(editor()?.value).toBe("");
    });

    test("isComposing on a printable key opens it empty too", () => {
        const { cell, editor } = setup([NAME]);
        cell(0, 0).focus();
        press(cell(0, 0), { key: "n", isComposing: true });
        expect(editor()?.value).toBe("");
    });

    test("a shortcut, a column without editOnType, and a number editor do not open it", () => {
        const { cell, editor } = setup([{ ...NAME, editOnType: false }, AGE]);
        cell(0, 0).focus();
        press(cell(0, 0), { key: "B" });
        press(cell(0, 0), { key: "b", ctrlKey: true });
        press(cell(0, 1), { key: "5" });
        expect(editor()).toBeNull();
    });

    test("type-ahead is off for the column: a letter edits the focused row, it does not move", () => {
        const { cell, editor } = setup([NAME]);
        cell(0, 0).focus();
        press(cell(0, 0), { key: "B" });
        expect(editor()?.closest("[data-row]")?.getAttribute("data-row")).toBe("0");
    });

    test("F2 still selects the whole value", () => {
        const { cell, editor } = setup([NAME]);
        cell(0, 0).focus();
        press(cell(0, 0), { key: "F2" });
        const input = editor()!;
        expect([input.selectionStart, input.selectionEnd]).toEqual([0, 3]);
    });
});
