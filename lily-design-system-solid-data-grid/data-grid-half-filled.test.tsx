import { flush } from "solid-js";
import { describe, expect, test, vi } from "vitest";

import DataGrid from "./DataGrid";
import type { DataGridColumn } from "./DataGrid";
import { fireEvent, render } from "./test-utils";

// A half-filled number ("12e") reads as blank. Committing it must not erase the value the row holds.

const half = (input: HTMLInputElement) => {
    Object.defineProperty(input, "validity", {
        configurable: true,
        get: () => ({ badInput: true }),
    });
};
const COLS: DataGridColumn[] = [{ id: "v", header: "V", editable: true, editor: "number" }];
const CELL = '.data-table-body [data-row="0"]';

describe("DataGrid — a half-filled editor", () => {
    test("a half-filled number keeps the editor open and saves nothing", async () => {
        const onCellEdit = vi.fn();
        render(() => (
            <DataGrid
                label="G"
                columns={COLS}
                rows={[{ v: 12 }]}
                onCellEdit={onCellEdit}
                warnMissingLabels={false}
            />
        ));
        await fireEvent.dblClick(document.querySelector(CELL)!);
        flush();
        const editor = () => document.querySelector<HTMLInputElement>(".data-grid-cell-editor")!;
        half(editor());
        await fireEvent.input(editor(), { target: { value: "" } });
        flush();
        await fireEvent.keyDown(editor(), { key: "Enter" });
        flush();
        expect(onCellEdit).not.toHaveBeenCalled();
        expect(editor().getAttribute("aria-invalid")).toBe("true");
    });
});
