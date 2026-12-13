import { act, fireEvent, render, screen } from "@testing-library/react";
import * as React from "react";
import { describe, expect, test, vi } from "vitest";

import { DataGrid, type DataGridColumn } from "./DataGrid";

// editOnType (tasks.md P80-T3): a printable key on a focused cell of an editable text column opens the editor with that
// key as its draft, a key an input method is composing opens it empty and is left to the input method, and type-ahead
// is off for the column. The real-browser check, with composed text, is the Svelte package's e2e/edit-on-type.spec.ts.

const rows = () => [
    { name: "Ann", age: 30 },
    { name: "Bob", age: 40 },
];

function setup(columns: DataGridColumn[]) {
    const onCellEdit = vi.fn();
    render(
        <DataGrid
            label="Patients"
            columns={columns}
            rows={rows()}
            onCellEdit={onCellEdit}
            warnMissingLabels={false}
        />,
    );
    const cell = (row: number, col: number) =>
        document.querySelector<HTMLElement>(
            `.data-table-body [data-row="${row}"][data-col="${col}"]`,
        )!;
    return { onCellEdit, cell };
}

const NAME: DataGridColumn = { id: "name", header: "Name", editable: true, editOnType: true };
const AGE: DataGridColumn = {
    id: "age",
    header: "Age",
    editable: true,
    editor: "number",
    editOnType: true,
};

describe("DataGrid editOnType (P80-T3)", () => {
    test("a letter opens the editor with that letter, the caret after it; the value arrives once", async () => {
        const { onCellEdit, cell } = setup([NAME]);
        const first = cell(0, 0);
        first.focus();
        const typed = new KeyboardEvent("keydown", { key: "B", bubbles: true, cancelable: true });
        act(() => void first.dispatchEvent(typed));
        await act(async () => {});
        expect(typed.defaultPrevented).toBe(true);
        const input = screen.getByRole("textbox", { name: "Name" }) as HTMLInputElement;
        expect(input.value).toBe("B");
        expect(document.activeElement).toBe(input);
        expect([input.selectionStart, input.selectionEnd]).toEqual([1, 1]);
        await fireEvent.input(input, { target: { value: "Bea" } });
        await fireEvent.keyDown(input, { key: "Enter" });
        expect(onCellEdit).toHaveBeenCalledTimes(1);
        expect(onCellEdit.mock.calls[0][0]).toMatchObject({
            columnId: "name",
            value: "Bea",
            previous: "Ann",
        });
    });

    test("a key an input method is composing opens the editor empty and is not prevented", async () => {
        const { cell } = setup([NAME]);
        const first = cell(0, 0);
        first.focus();
        const process = new KeyboardEvent("keydown", {
            key: "Process",
            bubbles: true,
            cancelable: true,
        });
        act(() => void first.dispatchEvent(process));
        await act(async () => {});
        expect(process.defaultPrevented).toBe(false);
        expect((screen.getByRole("textbox", { name: "Name" }) as HTMLInputElement).value).toBe("");
    });

    test("isComposing on a printable key opens it empty too", async () => {
        const { cell } = setup([NAME]);
        cell(0, 0).focus();
        act(
            () =>
                void cell(0, 0).dispatchEvent(
                    new KeyboardEvent("keydown", {
                        key: "n",
                        isComposing: true,
                        bubbles: true,
                        cancelable: true,
                    }),
                ),
        );
        await act(async () => {});
        expect((screen.getByRole("textbox", { name: "Name" }) as HTMLInputElement).value).toBe("");
    });

    test("a shortcut, a column without editOnType, and a number editor do not open it", async () => {
        const plain = setup([{ ...NAME, editOnType: false }, AGE]);
        plain.cell(0, 0).focus();
        await fireEvent.keyDown(plain.cell(0, 0), { key: "B" });
        await fireEvent.keyDown(plain.cell(0, 0), { key: "b", ctrlKey: true });
        await fireEvent.keyDown(plain.cell(0, 1), { key: "5" });
        await act(async () => {});
        expect(screen.queryByRole("textbox")).toBeNull();
        expect(screen.queryByRole("spinbutton")).toBeNull();
    });

    test("type-ahead is off for the column: a letter edits the focused row, it does not move", async () => {
        const { cell } = setup([NAME]);
        cell(0, 0).focus();
        await fireEvent.keyDown(cell(0, 0), { key: "B" });
        await act(async () => {});
        const input = screen.getByRole("textbox", { name: "Name" });
        expect(input.closest("[data-row]")?.getAttribute("data-row")).toBe("0");
    });

    test("F2 still selects the whole value", async () => {
        const { cell } = setup([NAME]);
        cell(0, 0).focus();
        await fireEvent.keyDown(cell(0, 0), { key: "F2" });
        await act(async () => {});
        const input = screen.getByRole("textbox", { name: "Name" }) as HTMLInputElement;
        expect([input.selectionStart, input.selectionEnd]).toEqual([0, 3]);
    });
});
