// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from "vitest";

import { DataGrid } from "./data-grid.js";
import type { DataGridColumn } from "./data-grid.js";

if (!customElements.get("data-grid")) customElements.define("data-grid", DataGrid);

// A half-filled number ("12e") reads as blank. Committing it must not erase the value the row holds.

afterEach(() => document.body.replaceChildren());

const half = (input: HTMLInputElement) => {
    Object.defineProperty(input, "validity", {
        configurable: true,
        get: () => ({ badInput: true }),
    });
};
const COLS: DataGridColumn[] = [{ id: "v", header: "V", editable: true, editor: "number" }];
const CELL = '.data-table-body [data-row="0"]';

describe("DataGrid — a half-filled editor", () => {
    test("a half-filled number keeps the editor open and saves nothing", () => {
        const onCellEdit = vi.fn();
        const grid = document.createElement("data-grid") as DataGrid;
        grid.setAttribute("label", "G");
        grid.columns = COLS;
        grid.rows = [{ v: 12 }] as never;
        Object.assign(grid, { onCellEdit, warnMissingLabels: false });
        document.body.append(grid);
        grid.querySelector(CELL)!.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
        const editor = grid.querySelector<HTMLInputElement>(".data-grid-cell-editor")!;
        half(editor);
        editor.value = "";
        editor.dispatchEvent(new Event("input", { bubbles: true }));
        grid.querySelector(".data-grid-cell-editor")!.dispatchEvent(
            new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
        );
        expect(onCellEdit).not.toHaveBeenCalled();
        expect(grid.querySelector(".data-grid-cell-editor")!.getAttribute("aria-invalid")).toBe(
            "true",
        );
    });
});
