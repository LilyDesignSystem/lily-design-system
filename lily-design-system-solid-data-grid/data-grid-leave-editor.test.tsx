/* Leaving a cell editor (spec §8.176–§8.177, tasks.md P89-T1f): the click that ends an edit is kept, and so is the focus. */
import { cleanup, render } from "./test-utils";
import { createSignal } from "solid-js";
import { afterEach, describe, expect, test, vi } from "vitest";

import DataGrid from "./DataGrid";
import type { DataGridColumn, DataGridRow } from "./DataGrid";

afterEach(cleanup);

describe("DataGrid — leaving a cell editor (§8.176–§8.177, tasks.md P89-T1f)", () => {
    const COLS: DataGridColumn[] = [
        { id: "name", header: "Name", editable: true },
        {
            id: "dose",
            header: "Dose",
            sortable: true,
            editable: true,
            editor: "number",
            validate: (value) => (Number(value) < 0 ? "Too low" : undefined),
        },
    ];
    const cell = (row: number, col: number) =>
        document.querySelector<HTMLElement>(
            `.data-table-body [data-row="${row}"][data-col="${col}"]`,
        )!;
    const box = (row: number) => cell(row, 0).querySelector<HTMLInputElement>("input")!;
    const editor = () => document.querySelector<HTMLInputElement>(".data-grid-cell-editor");
    const after = () => document.querySelector<HTMLElement>("#after")!;
    const names = () => [0, 1, 2].map((row) => cell(row, 1).textContent!.trim());
    const mouse = (el: Element, type: string) =>
        el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true }));
    const act = async (step: () => unknown, settle = true) => {
        step();
        if (settle) await new Promise((resolve) => setTimeout(resolve, 5));
    };

    /** Rows sorted by dose, the first one's dose open and changed to `value`, which moves it last when it is 9. */
    async function edit(value = "9") {
        const onCellEdit = vi.fn();
        let rows: DataGridRow[] = [
            { id: "a", name: "Ann", dose: 1 },
            { id: "b", name: "Bo", dose: 2 },
            { id: "c", name: "Cy", dose: 3 },
        ];
        const onEdit = (change: { rowId: string; columnId: string; value: unknown }) => {
            onCellEdit(change.rowId, change.value);
            rows = rows.map((row) =>
                row.id === change.rowId ? { ...row, [change.columnId]: change.value } : row,
            );
            setLive(rows);
        };
        const [live, setLive] = createSignal(rows);
        render(() => (
            <DataGrid
                label="G"
                columns={COLS}
                rows={live()}
                rowId={(row) => String(row.id)}
                selectionMode="multiple"
                defaultSort={{ columnId: "dose", direction: "ascending" }}
                onCellEdit={onEdit}
                warnMissingLabels={false}
            />
        ));
        document.querySelector("#after")?.remove();
        document.body.append(Object.assign(document.createElement("button"), { id: "after" }));
        await act(() => mouse(cell(0, 2), "dblclick"));
        await act(() => {
            editor()!.value = value;
            editor()!.dispatchEvent(new Event("input", { bubbles: true }));
        });
        return onCellEdit;
    }

    test("§8.176 the focus stays where the person went; Enter gives it to the cell", async () => {
        const onCellEdit = await edit();
        await act(() => after().focus());
        expect(onCellEdit.mock.calls).toEqual([["a", 9]]);
        expect(editor()).toBeNull();
        expect(document.activeElement).toBe(after());
        await act(() => mouse(cell(0, 2), "dblclick"));
        await act(() =>
            editor()!.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })),
        );
        expect(document.activeElement).toBe(cell(0, 2));
    });

    test("§8.176 a refused value keeps the editor open, and the focus where the person went", async () => {
        const onCellEdit = await edit("-1");
        await act(() => after().focus());
        expect(onCellEdit).not.toHaveBeenCalled();
        expect(editor()!.getAttribute("aria-invalid")).toBe("true");
        expect(document.activeElement).toBe(after());
    });

    test("§8.176 when another window takes the focus, the cell has it on the way back", async () => {
        const onCellEdit = await edit("1.5");
        // The browser sends a blur, but the page keeps the editor as its active element.
        await act(() => {
            editor()!.dispatchEvent(new FocusEvent("blur"));
            editor()?.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
        });
        expect(onCellEdit.mock.calls).toEqual([["a", 1.5]]);
        expect(document.activeElement).toBe(cell(0, 2));
    });

    test("§8.176 after Enter the focus is on the record that was edited, though the save moves its row", async () => {
        await edit("2.5");
        await act(() =>
            editor()!.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })),
        );
        expect(names()).toEqual(["Bo", "Ann", "Cy"]);
        expect(document.activeElement).toBe(cell(1, 2));
    });

    test("§8.176 a person chosen in a dialog that has the focus gives it back to the record, though its row moves", async () => {
        let choose: (person: { id: string; name: string }) => void = () => {};
        const columns: DataGridColumn[] = [
            {
                id: "lead",
                header: "Lead",
                type: "person",
                sortable: true,
                editable: true,
                editor: "person",
                personEditor: (ctx) => {
                    choose = ctx.commit;
                    return <span>Choosing</span>;
                },
            },
        ];
        let rows: DataGridRow[] = [
            { id: "a", lead: { id: "1", name: "Ann" } },
            { id: "b", lead: { id: "2", name: "Bo" } },
        ];
        const onEdit = (change: { value: unknown }) => {
            rows = [{ ...rows[0], lead: change.value }, rows[1]];
            setLive(rows);
        };
        const [live, setLive] = createSignal(rows);
        render(() => (
            <DataGrid
                label="G"
                columns={columns}
                rows={live()}
                rowId={(row) => String(row.id)}
                defaultSort={{ columnId: "lead", direction: "ascending" }}
                onCellEdit={onEdit}
                warnMissingLabels={false}
            />
        ));
        const dialog = Object.assign(document.createElement("button"), { id: "after" });
        document.body.append(dialog);
        await act(() => cell(0, 0).focus());
        await act(() => mouse(cell(0, 0), "dblclick"));
        await act(() => dialog.focus());
        await act(() => choose({ id: "3", name: "Di" }));
        expect(cell(1, 0).textContent).toContain("Di");
        expect(document.activeElement).toBe(cell(1, 0));
        dialog.remove();
    });

    test("a row keeps its element when the order changes", async () => {
        await edit();
        const cy = cell(2, 1).closest("tr");
        await act(() => after().focus());
        expect(names()).toEqual(["Bo", "Cy", "Ann"]);
        expect(cell(1, 1).closest("tr")).toBe(cy);
    });

    test("typing keeps the caret after what was typed", async () => {
        await edit("1");
        await act(() => after().focus());
        await act(() => mouse(cell(0, 1), "dblclick"));
        for (const text of ["B", "Be"]) {
            await act(() => {
                editor()!.value = text;
                editor()!.dispatchEvent(new Event("input", { bubbles: true }));
            });
            expect(editor()!.value).toBe(text);
            expect([editor()!.selectionStart, editor()!.selectionEnd]).toEqual([
                text.length,
                text.length,
            ]);
        }
    });

    test("§8.177 a press waits for its click, and selects the row it was on though the save moves it", async () => {
        const onCellEdit = await edit();
        const cy = box(2);
        await act(() => {
            mouse(cy, "mousedown");
            cy.focus();
        });
        expect(onCellEdit).not.toHaveBeenCalled();
        expect(names()).toEqual(["Ann", "Bo", "Cy"]);
        await act(() => mouse(cy, "mouseup"), false);
        await act(() => cy.click());
        expect(onCellEdit.mock.calls).toEqual([["a", 9]]);
        expect(names()).toEqual(["Bo", "Cy", "Ann"]);
        expect([0, 1, 2].map((row) => box(row).checked)).toEqual([false, true, false]);
    });

    test("§8.177 a press that ends without a click saves then", async () => {
        const onCellEdit = await edit();
        await act(() => {
            mouse(cell(1, 1), "mousedown");
            cell(1, 1).focus();
        });
        expect(onCellEdit).not.toHaveBeenCalled();
        await act(() => mouse(document.body, "mouseup"));
        expect(onCellEdit.mock.calls).toEqual([["a", 9]]);
        expect(document.activeElement!.textContent).toContain("Bo");
    });
});
