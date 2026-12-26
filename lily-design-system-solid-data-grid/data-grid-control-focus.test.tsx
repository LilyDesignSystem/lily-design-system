/* A control in the header keeps the focus when the rows change (spec §8.178, tasks.md P89-T1h). */
import { cleanup, render } from "./test-utils";
import { createSignal, flush } from "solid-js";
import { afterEach, describe, expect, test } from "vitest";

import DataGrid from "./DataGrid";
import type { DataGridColumn, DataGridRow } from "./DataGrid";

afterEach(cleanup);

describe("DataGrid — focus on a control in the header (§8.178, tasks.md P89-T1h)", () => {
    const COLS: DataGridColumn[] = [
        { id: "name", header: "Name", sortable: true, resizable: true },
        { id: "dose", header: "Dose", sortable: true },
    ];
    const ROWS: DataGridRow[] = [
        { id: "a", name: "Ann", dose: 1 },
        { id: "b", name: "Bo", dose: 2 },
    ];
    const heads = () => [...document.querySelectorAll<HTMLElement>(".data-table-head th")];

    test("§8.178 new rows and a new column order leave the focus on the same control", () => {
        const [rows, setRows] = createSignal(ROWS);
        const [columns, setColumns] = createSignal(COLS);
        render(() => (
            <DataGrid
                label="G"
                columns={columns()}
                rows={rows()}
                rowId={(row) => String(row.id)}
                warnMissingLabels={false}
            />
        ));
        for (const selector of [".data-grid-sort-button", ".data-grid-resize-handle"]) {
            const control = document.querySelector<HTMLElement>(selector)!;
            control.focus();
            setRows((old) => old.map((row) => ({ ...row })));
            flush();
            expect(document.activeElement).toBe(control);
        }
        const kept = heads();
        // The kept header still says what its column says now, in its new place.
        setColumns([COLS[1], { ...COLS[0], header: "Full name" }]);
        flush();
        expect(heads().map((th) => th.textContent)).toEqual(["Dose", "Full name"]);
        expect(heads()[1] === kept[0] && heads()[0] === kept[1]).toBe(true);
        expect(heads().map((th) => th.dataset.col)).toEqual(["0", "1"]);
        heads()[1].querySelector<HTMLElement>("button")!.click();
        flush();
        expect(heads().map((th) => th.getAttribute("aria-sort"))).toEqual(["none", "ascending"]);
    });
});
