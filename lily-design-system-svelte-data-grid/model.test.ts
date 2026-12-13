import { render } from "@testing-library/svelte";
import { tick } from "svelte";
import { afterEach, describe, expect, test } from "vitest";

import DataGrid from "./DataGrid.svelte";
import type { DataGridColumn, DataGridLabels, DataGridRow, DataGridSort } from "./DataGrid.svelte";

// Kept state compared with fresh state (tasks.md P80-T4). A grid is driven through a seeded run of random steps: the
// search and its field, the sort and the sorts after it, the page, the selection, the column order, and `rows`
// replaced with new values under the same ids. After each step what it shows must equal what a grid rendered fresh with
// the same props shows, so no derived state (the search index, the sorted order, the page plan) is left from before.
// A failure names its seed and step, so it can be replayed.

const COLUMNS: DataGridColumn[] = [
    { id: "name", header: "Name", sortable: true, filterable: true },
    { id: "ward", header: "Ward", sortable: true, filterable: true },
    { id: "age", header: "Age", sortable: true, filterable: false },
];
const LABELS: Partial<DataGridLabels> = {
    pageStatus: (page, pageCount, rowCount) => `Page ${page} of ${pageCount} (${rowCount})`,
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
};

function step(next: () => number, p: Props): { name: string; props: Props } {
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

const base = {
    label: "Patients",
    columns: COLUMNS,
    pageSize: PAGE_SIZE,
    labels: LABELS,
    selectionMode: "multiple" as const,
    warnMissingLabels: false,
    rowId: (r: DataGridRow) => String(r.id),
};

afterEach(() => document.body.replaceChildren());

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
            };
            // The snapshot must see something, or two empty grids would always be equal.
            const shown = { rows: 0, status: false };
            const kept = render(DataGrid, { props: { ...base, ...props } });
            await tick();
            for (let i = 1; i <= 40; i += 1) {
                const { name, props: changed } = step(next, props);
                props = changed;
                await kept.rerender({ ...base, ...props });
                await tick();
                const fresh = render(DataGrid, { props: { ...base, ...props } });
                await tick();
                expect(snapshot(kept.container), `seed ${seed}, step ${i} (${name})`).toEqual(
                    snapshot(fresh.container),
                );
                shown.rows += snapshot(kept.container).rows.length;
                shown.status ||= snapshot(kept.container).status !== "";
                fresh.unmount();
            }
            expect(shown.rows).toBeGreaterThan(40);
            expect(shown.status).toBe(true);
        });
    }
});
