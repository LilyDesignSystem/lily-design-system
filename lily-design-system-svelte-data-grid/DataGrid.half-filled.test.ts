// A half-filled number or date ("12e", a date with its day removed) reads as blank. Committing it must not erase the
// value the row holds: the edit is refused, as any value that cannot be read is.
import { cleanup, render } from "@testing-library/svelte";
import { tick } from "svelte";
import { afterEach, describe, expect, test, vi } from "vitest";

import DataGrid from "./DataGrid.svelte";
import type { DataGridColumn, DataGridRow } from "./DataGrid.svelte";

afterEach(cleanup);

describe("DataGrid — a half-filled editor", () => {
    async function open(editor: "number" | "date" | "time", value: unknown) {
        const onCellEdit = vi.fn();
        render(DataGrid, {
            props: {
                label: "G",
                columns: [{ id: "v", header: "V", editable: true, editor }] as DataGridColumn[],
                rows: [{ id: "a", v: value }] as DataGridRow[],
                rowId: (row: DataGridRow) => String(row.id),
                onCellEdit,
                warnMissingLabels: false,
            },
        });
        const cell = document.querySelector<HTMLElement>('.data-table-body [data-row="0"]')!;
        cell.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
        await tick();
        const input = () => document.querySelector<HTMLInputElement>(".data-grid-cell-editor");
        return { onCellEdit, input };
    }

    const half = (input: HTMLInputElement, badInput: boolean) => {
        Object.defineProperty(input, "validity", { configurable: true, get: () => ({ badInput }) });
        input.value = "";
        input.dispatchEvent(new Event("input", { bubbles: true }));
    };
    const enter = (input: HTMLInputElement) =>
        input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));

    test.each([
        ["number", 12],
        ["date", "2027-03-04"],
        ["time", "09:30"],
    ] as const)("a half-filled %s keeps the editor open and saves nothing", async (kind, value) => {
        const { onCellEdit, input } = await open(kind, value);
        half(input()!, true);
        await tick();
        enter(input()!);
        await tick();
        expect(onCellEdit).not.toHaveBeenCalled();
        expect(input()!.getAttribute("aria-invalid")).toBe("true");
    });

    test("an emptied box still clears the value", async () => {
        const { onCellEdit, input } = await open("number", 12);
        half(input()!, false);
        await tick();
        enter(input()!);
        await tick();
        expect(onCellEdit.mock.calls[0]![0]).toMatchObject({ value: null, previous: 12 });
    });
});
