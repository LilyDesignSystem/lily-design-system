import { fireEvent, render, within } from "@testing-library/svelte";
import { tick } from "svelte";
import { afterEach, describe, expect, test } from "vitest";

import DataGrid from "./DataGrid.svelte";
import type {
    DataGridColumn,
    DataGridMessages,
    DataGridRow,
    DataGridSort,
} from "./DataGrid.svelte";

// Kept state compared with fresh state (tasks.md P80-T4). A grid is driven through a seeded run of random steps: the
// search and its field, the sort and the sorts after it, the page, the selection, the column order, and `rows`
// replaced with new values under the same ids. After each step what it shows must equal what a grid rendered fresh with
// the same props shows, so no derived state (the search index, the sorted order, the page plan) is left from before.
// A failure names its seed and step, so it can be replayed.

const COLUMNS: DataGridColumn[] = [
    { id: "name", header: "Name", sortable: true, filterable: true, editable: true },
    { id: "ward", header: "Ward", sortable: true, filterable: true, hidable: true },
    { id: "age", header: "Age", sortable: true, filterable: false, hidable: true },
];
const LABELS: Partial<DataGridMessages> = {
    pageStatus: (page, pageCount, rowCount) => `Page ${page} of ${pageCount} (${rowCount})`,
    columnVisibility: "Columns",
};
const NAMES = ["Ada", "Bea", "Cai", "Dev", "Eli", "Fen", "Gus", "Hal", "Ivy", "Jun", "Kit", "Lou"];
const WARDS = ["North", "South", "East", "West"];
const SIZE = 24;
const PAGE_SIZE = 5;

// A small deterministic generator, as in stress.test.ts.
function random(seed: number) {
    let s = seed >>> 0;
    return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 2 ** 32;
    };
}

type Props = {
    rows: DataGridRow[];
    filter: string;
    filterField: string;
    sort: DataGridSort;
    thenBy: DataGridSort[];
    page: number;
    selected: string[];
    columnOrder: string[];
    hidden: string[];
};

/** A step the grid's own controls take, on the kept grid only; the fresh grid gets its result through props. */
type Action =
    | { kind: "hide"; columnId: string }
    | { kind: "edit"; value: string }
    | { kind: "undo" }
    | { kind: "redo" };

function step(next: () => number, p: Props): { name: string; props: Props; action?: Action } {
    const pick = <T>(list: readonly T[]): T => list[Math.floor(next() * list.length)];
    const directions = ["ascending", "descending", "none"] as const;
    const kinds = [
        "rows",
        "filter",
        "field",
        "sort",
        "thenBy",
        "page",
        "selected",
        "order",
        "hide",
        "edit",
        "edit",
        "undo",
        "redo",
    ] as const;
    const kind = pick(kinds);
    switch (kind) {
        case "rows":
            // Same ids, new values: whatever was built from the old values must be rebuilt.
            return { name: "rows", props: { ...p, rows: makeRows(next) } };
        case "filter":
            return {
                name: "filter",
                props: { ...p, filter: pick(["", ...NAMES, ...WARDS, "a", "e", "zz"]) },
            };
        case "field":
            return { name: "field", props: { ...p, filterField: pick(["", "name", "ward"]) } };
        case "sort":
            return {
                name: "sort",
                props: {
                    ...p,
                    sort: { columnId: pick(["name", "ward", "age"]), direction: pick(directions) },
                },
            };
        case "thenBy":
            return {
                name: "thenBy",
                props: {
                    ...p,
                    thenBy:
                        next() < 0.3
                            ? []
                            : [
                                  {
                                      columnId: pick(["name", "ward", "age"]),
                                      direction: pick(directions),
                                  },
                              ],
                },
            };
        case "page":
            return { name: "page", props: { ...p, page: 1 + Math.floor(next() * 6) } };
        case "selected":
            return {
                name: "selected",
                props: {
                    ...p,
                    selected: Array.from({ length: SIZE }, (_, i) => String(i)).filter(
                        () => next() < 0.2,
                    ),
                },
            };
        case "order": {
            const ids = ["name", "ward", "age"];
            for (let i = ids.length - 1; i > 0; i -= 1) {
                const j = Math.floor(next() * (i + 1));
                [ids[i], ids[j]] = [ids[j], ids[i]];
            }
            return { name: "order", props: { ...p, columnOrder: ids } };
        }
        case "hide": {
            const columnId = pick(["ward", "age"]);
            const hidden = p.hidden.includes(columnId)
                ? p.hidden.filter((id) => id !== columnId)
                : [...p.hidden, columnId];
            return { name: "hide", props: { ...p, hidden }, action: { kind: "hide", columnId } };
        }
        case "edit":
            return { name: "edit", props: p, action: { kind: "edit", value: pick(NAMES) } };
        case "undo":
        case "redo":
            return { name: kind, props: p, action: { kind } };
    }
}

function makeRows(next: () => number): DataGridRow[] {
    return Array.from({ length: SIZE }, (_, i) => ({
        id: i,
        name: NAMES[Math.floor(next() * NAMES.length)],
        ward: WARDS[Math.floor(next() * WARDS.length)],
        age: 20 + Math.floor(next() * 60),
    }));
}

/** Tick a column's checkbox in the grid's column visibility fieldset. */
async function toggleColumn(root: HTMLElement, header: string): Promise<void> {
    const fieldset = root.querySelector<HTMLElement>(".data-grid-column-visibility")!;
    await fireEvent.click(within(fieldset).getByRole("checkbox", { name: header }));
}

/** The kept grid's body cell under the Name header in its first shown row, if any. */
function nameCell(root: HTMLElement): HTMLElement | undefined {
    const headers = Array.from(root.querySelectorAll(".data-table-head .data-table-th"));
    const at = headers.findIndex((th) => th.textContent?.trim() === "Name");
    const row = root.querySelector(".data-table-body .data-table-row");
    return (row?.children[at] as HTMLElement | undefined) ?? undefined;
}

/** What a grid shows: its header order, each body row's cells and selection, and the page status. */
function snapshot(root: HTMLElement) {
    return {
        headers: Array.from(root.querySelectorAll(".data-table-head .data-table-th")).map((th) =>
            th.textContent?.trim(),
        ),
        rows: Array.from(root.querySelectorAll(".data-table-body .data-table-row")).map((row) => ({
            cells: Array.from(row.querySelectorAll(".data-table-td")).map((td) =>
                td.textContent?.trim(),
            ),
            selected: row.getAttribute("aria-selected"),
        })),
        status: root.querySelector(".data-grid-page-status")?.textContent?.trim() ?? "",
    };
}

// Edits the kept grid reports, written into new rows after each step (the consumer owns the data).
let reported: { rowId: string; columnId: string; value: unknown }[] = [];
const base = {
    onCellEdit: (e: { rowId: string; columnId: string; value: unknown }) => {
        reported.push({ rowId: e.rowId, columnId: e.columnId, value: e.value });
    },
    label: "Patients",
    columns: COLUMNS,
    pageSize: PAGE_SIZE,
    messages: LABELS,
    selectionMode: "multiple" as const,
    warnMissingLabels: false,
    rowId: (r: DataGridRow) => String(r.id),
};

/** The props a grid takes: everything but `hidden`, which is the grid's own state, set through its checkboxes. */
const gridProps = ({ hidden: _hidden, ...props }: Props) => ({ ...base, ...props });

afterEach(() => {
    document.body.replaceChildren();
    reported = [];
});

describe("DataGrid: kept state equals fresh state (P80-T4)", () => {
    for (const seed of [1, 7, 42, 2026]) {
        test(`seed ${seed}: 40 random steps`, async () => {
            const next = random(seed);
            let props: Props = {
                rows: makeRows(next),
                filter: "",
                filterField: "",
                sort: { columnId: "", direction: "none" },
                thenBy: [],
                page: 1,
                selected: [],
                columnOrder: [],
                hidden: [],
            };
            // The snapshot must see something, or two empty grids would always be equal.
            const shown = { rows: 0, status: false, edits: 0 };
            const kept = render(DataGrid, { props: gridProps(props) });
            await tick();
            for (let i = 1; i <= 40; i += 1) {
                const { name, props: changed, action } = step(next, props);
                props = changed;
                const root = kept.container as HTMLElement;
                if (action?.kind === "hide")
                    await toggleColumn(root, action.columnId === "ward" ? "Ward" : "Age");
                if (action?.kind === "edit") {
                    const cell = nameCell(root);
                    if (cell) {
                        await fireEvent.keyDown(cell, { key: "F2" });
                        const input = within(root).getByRole("textbox", { name: "Name" });
                        await fireEvent.input(input, { target: { value: action.value } });
                        await fireEvent.keyDown(input, { key: "Enter" });
                    }
                }
                if (action?.kind === "undo" || action?.kind === "redo") {
                    const cell = root.querySelector<HTMLElement>(".data-table-body .data-table-td");
                    if (cell)
                        await fireEvent.keyDown(cell, {
                            key: action.kind === "undo" ? "z" : "y",
                            ctrlKey: true,
                        });
                }
                // Write what the grid reported into new rows, as the consumer would.
                shown.edits += reported.length;
                for (const e of reported.splice(0))
                    props = {
                        ...props,
                        rows: props.rows.map((r) =>
                            String(r.id) === e.rowId ? { ...r, [e.columnId]: e.value } : r,
                        ),
                    };
                await kept.rerender(gridProps(props));
                await tick();
                const fresh = render(DataGrid, { props: gridProps(props) });
                await tick();
                for (const id of props.hidden)
                    await toggleColumn(
                        fresh.container as HTMLElement,
                        id === "ward" ? "Ward" : "Age",
                    );
                expect(snapshot(kept.container), `seed ${seed}, step ${i} (${name})`).toEqual(
                    snapshot(fresh.container),
                );
                shown.rows += snapshot(kept.container).rows.length;
                shown.status ||= snapshot(kept.container).status !== "";
                fresh.unmount();
            }
            expect(shown.rows).toBeGreaterThan(40);
            expect(shown.edits).toBeGreaterThan(0);
            expect(shown.status).toBe(true);
        });
    }
});
