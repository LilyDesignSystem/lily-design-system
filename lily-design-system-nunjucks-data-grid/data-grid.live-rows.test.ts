// @vitest-environment jsdom
// What a saved view, a filter and live data may do to the rows (tasks.md P100-T1 to T4, T6).
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { DataGrid } from "./data-grid.js";
import type { DataGridColumn, DataGridExport, DataGridLabels, DataGridRow } from "./data-grid.js";

if (!customElements.get("data-grid")) customElements.define("data-grid", DataGrid);

const KEY = "lily-p100";
const LABELS: DataGridLabels = {
    search: "Search rows",
    columnVisibility: "Columns",
    columnVisibilityOption: (header) => `Show ${header}`,
    selectAll: "Select all rows",
    selectRow: (row) => `Select ${row}`,
};
const COLUMNS: DataGridColumn[] = [
    { id: "name", header: "Name", sortable: true },
    { id: "allergy", header: "Allergy", hidable: true },
    { id: "wait", header: "Wait", sortable: true, hidable: true, type: "number" },
];
const PEOPLE: DataGridRow[] = [
    { id: "a", name: "Ann", allergy: "Latex", wait: 30 },
    { id: "b", name: "Bo", allergy: "None", wait: 20 },
    { id: "c", name: "Cy", allergy: "Nuts", wait: 10 },
];
let grid: DataGrid;
function mount(props: Partial<DataGrid> = {}, on: Record<string, (detail: never) => void> = {}) {
    grid = document.createElement("data-grid") as DataGrid;
    for (const [name, listen] of Object.entries(on))
        grid.addEventListener(name, (event) => listen((event as CustomEvent).detail as never));
    const all = {
        label: "G",
        columns: COLUMNS,
        rowId: (row: DataGridRow) => String(row.id),
        rows: PEOPLE,
        labels: LABELS,
        ...props,
    };
    Object.assign(grid, all);
    document.body.append(grid);
}
const heads = () =>
    [...grid.querySelectorAll(".data-table-head .data-table-th")]
        .map((th) => th.textContent!.trim())
        .filter(Boolean);
const bodyRows = () => [...grid.querySelectorAll(".data-table-body .data-table-row")];
const names = () => bodyRows().map((row) => row.textContent!.match(/Ann|Bo|Cy|Di/)![0]);
const header = () => grid.querySelector<HTMLInputElement>(".data-table-head input")!;
const described = () =>
    (grid.querySelector('[role="grid"]')!.getAttribute("aria-describedby") ?? "")
        .split(" ")
        .map((id) => document.getElementById(id)?.textContent)
        .join(" ");
const save = (view: object) => localStorage.setItem(KEY, JSON.stringify({ version: 1, ...view }));

beforeEach(() => localStorage.clear());
afterEach(() => {
    document.body.innerHTML = "";
    localStorage.clear();
});

describe("P100: what a saved view, a filter and live data may do to the rows", () => {
    test("P100-T1 a saved view does not hide a column that is no longer hidable", () => {
        save({ hiddenColumnIds: ["allergy", "wait"] });
        const columns = COLUMNS.map((c) => (c.id === "allergy" ? { ...c, hidable: false } : c));
        mount({ storageKey: KEY, columns });
        expect(heads()).toEqual(["Name", "Allergy"]);
    });

    test("P100-T1 nothing is hidden with no label for the control that would bring it back", () => {
        save({ hiddenColumnIds: ["allergy"] });
        mount({ storageKey: KEY, labels: { search: "Search" } });
        expect(heads()).toEqual(["Name", "Allergy", "Wait"]);
    });

    test("P100-T1 labels given after the element is connected do not lose the hidden column", () => {
        save({ hiddenColumnIds: ["allergy"] });
        mount({ storageKey: KEY, labels: {} });
        expect(heads()).toEqual(["Name", "Allergy", "Wait"]);
        grid.labels = LABELS;
        expect(heads()).toEqual(["Name", "Wait"]);
    });

    test("P100-T6 viewrestore says what was applied and why the rest was not", () => {
        save({ hiddenColumnIds: ["allergy", "gone"], columnWidths: { name: -1, wait: 90 } });
        const viewrestore = vi.fn();
        mount({ storageKey: KEY }, { viewrestore });
        expect(viewrestore.mock.calls).toEqual([
            [
                {
                    applied: ["columnWidths", "hiddenColumnIds"],
                    dropped: [
                        { part: "columnWidths", reason: "invalid", columnId: "name" },
                        { part: "hiddenColumnIds", reason: "unknown-column", columnId: "gone" },
                    ],
                },
            ],
        ]);
    });

    test("P100-T6 with nothing saved, viewrestore is not sent", () => {
        const viewrestore = vi.fn();
        mount({ storageKey: KEY }, { viewrestore });
        expect(localStorage.getItem(KEY)).not.toBeNull();
        expect(viewrestore).not.toHaveBeenCalled();
    });

    test("P100-T2 selected rows a filter hides are exported, in the current sort", async () => {
        const onExport = vi.fn((_file: DataGridExport) => false);
        mount({
            selectionMode: "multiple",
            selected: ["a", "b", "c"],
            filter: "bo",
            exportScope: "selected",
            sort: { columnId: "wait", direction: "ascending" },
            onExport,
            labels: { ...LABELS, export: "Export", exportCsv: "CSV" },
        });
        expect(names()).toEqual(["Bo"]);
        grid.querySelector<HTMLElement>('[data-grid-export-format="csv"]')!.click();
        await vi.waitFor(() => expect(onExport).toHaveBeenCalled());
        const { blob, rowCount } = onExport.mock.calls[0][0];
        expect(rowCount).toBe(3);
        const text = new TextDecoder().decode(await blob.arrayBuffer());
        expect(text.match(/Ann|Bo|Cy/g)).toEqual(["Cy", "Bo", "Ann"]);
    });

    test("P100-T2 select-all leaves rows the filter hides, and the announcement counts them", () => {
        const selectionAnnouncement = vi.fn(() => "");
        mount({
            selectionMode: "multiple",
            selected: ["a"],
            filter: "bo",
            labels: { ...LABELS, selectionAnnouncement },
        });
        header().click();
        expect(grid.selected).toEqual(["a", "b"]);
        expect(selectionAnnouncement).toHaveBeenLastCalledWith(2, 1);
        header().click();
        expect(grid.selected).toEqual(["a"]);
    });

    test("P100-T2 select-all-scope sets what the checkbox covers, and its name can say how many", () => {
        mount({
            selectionMode: "multiple",
            pageSize: 2,
            labels: { ...LABELS, selectAll: (count) => `Select ${count} rows` },
        });
        expect(header().getAttribute("aria-label")).toBe("Select 3 rows");
        grid.setAttribute("select-all-scope", "page");
        expect(grid.selectAllScope).toBe("page");
        expect(header().getAttribute("aria-label")).toBe("Select 2 rows");
        header().click();
        expect(grid.selected).toEqual(["a", "b"]);
        expect(header().checked).toBe(true);
        grid.selectAllScope = "all";
        expect(header().checked).toBe(false);
        expect(header().indeterminate).toBe(true);
    });

    test("P100-T3 a hidden column that orders the rows is named, and described, until it is shown", () => {
        save({ hiddenColumnIds: ["wait"], sort: { columnId: "wait", direction: "descending" } });
        const hiddenSort = (name: string, direction: string) => `Sorted by ${name}, ${direction}`;
        mount({ storageKey: KEY, coverageLabel: "3 of 9", labels: { ...LABELS, hiddenSort } });
        expect(described()).toBe("3 of 9 Sorted by Wait, descending");
        const toggle = () =>
            [...grid.querySelectorAll("label")]
                .find((label) => label.textContent!.includes("Show Wait"))!
                .querySelector("input")!;
        toggle().click();
        expect(described()).toBe("3 of 9");
        toggle().click();
        expect(described()).toBe("3 of 9 Sorted by Wait, descending");
    });

    test("P100-T4 hold-order keeps each row in place, counts what waits, then applies it", () => {
        const pendingrows = vi.fn();
        mount(
            { holdOrder: true, sort: { columnId: "wait", direction: "ascending" } },
            { pendingrows },
        );
        const focusedRow = () => document.activeElement?.closest(".data-table-row")?.textContent;
        bodyRows()[0].querySelector<HTMLElement>(".data-table-td")!.focus();
        grid.rows = [
            ...PEOPLE.map((row) => (row.id === "c" ? { ...row, wait: 99 } : row)),
            { id: "d", name: "Di", allergy: "None", wait: 1 },
        ];
        expect(names()).toEqual(["Cy", "Bo", "Ann"]);
        expect(focusedRow()).toContain("99");
        expect(pendingrows).toHaveBeenLastCalledWith({ added: 1, moved: 1, leaving: 0 });
        grid.holdOrder = false;
        expect(names()).toEqual(["Di", "Bo", "Ann", "Cy"]);
        expect(pendingrows).toHaveBeenLastCalledWith({ added: 0, moved: 0, leaving: 0 });
        expect(pendingrows).toHaveBeenCalledTimes(2);
        expect(focusedRow()).toContain("Cy");
    });

    test("P100-T4 a sort the person makes while held applies at once", () => {
        mount({ holdOrder: true });
        [...grid.querySelectorAll<HTMLElement>(".data-grid-sort-button")]
            .find((button) => button.textContent === "Wait")!
            .click();
        expect(names()).toEqual(["Cy", "Bo", "Ann"]);
    });

    test("new rows leave the focus and the caret in the search box", () => {
        mount({ filter: "bo" });
        const search = grid.querySelector<HTMLInputElement>(".data-grid-search")!;
        search.focus();
        search.setSelectionRange(1, 1);
        grid.rows = [...PEOPLE].reverse();
        const after = grid.querySelector<HTMLInputElement>(".data-grid-search")!;
        expect(document.activeElement).toBe(after);
        expect(after.selectionStart).toBe(1);
    });
});
