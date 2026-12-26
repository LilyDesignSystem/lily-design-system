// @vitest-environment jsdom
// Server mode (Svelte spec §8.180 to §8.183, tasks.md P88-T1b): the application's server filters, sorts and pages; the grid only asks.
import { afterEach, describe, expect, test, vi } from "vitest";

import { DataGrid } from "./data-grid.js";
import type { DataGridRow } from "./data-grid.js";
import { resetDevWarnings } from "./dev-warning.js";

if (!customElements.get("data-grid")) customElements.define("data-grid", DataGrid);

const columns = [
    { id: "name", header: "Name", sortable: true, format: (v: unknown) => String(v) },
    { id: "ward", header: "Ward", sortable: true },
];
// In an order no client sort would give, so a grid that sorts them shows it.
const PAGE = [
    { id: "c", name: "Cai", ward: 2 },
    { id: "a", name: "Ann", ward: 3 },
    { id: "b", name: "Bea", ward: 1 },
];
const labels = {
    search: "Search",
    searchField: "Search in",
    searchAllFields: "All columns",
    previousPage: "Previous",
    nextPage: "Next",
    pageStatus: (p: number, n: number, rows: number) => `Page ${p} of ${n} (${rows} rows)`,
    pageAnnouncement: (p: number, n: number) => `Now on page ${p} of ${n}`,
    filterAnnouncement: (n: number, all: number) => `${n} of ${all} match`,
    sortAnnouncement: (h: string, d: string) => `${h} ${d}`,
    selectAll: "Select the rows on this page",
    selectionColumn: "Selected",
    selectRow: (r: string) => `Select ${r}`,
};
const base = {
    label: "Patients",
    columns,
    rows: PAGE,
    rowId: (row: DataGridRow) => String(row.id),
    processing: "server",
    totalRows: 40,
    pageSize: 3,
    labels,
    warnMissingLabels: false,
};
let grid: DataGrid;
const EVENTS: Record<string, string> = {
    onSortChange: "sortchange",
    onThenByChange: "thenbychange",
    onFilterChange: "filterchange",
    onPageChange: "pagechange",
    onSelectionChange: "selectionchange",
};
/** Lets the grid answer: it waits for every property set in one go. */
const settled = () => new Promise((resolve) => setTimeout(resolve));
/** Draws a grid; an `on…` name is listened to as its event. */
function mount(props: Record<string, unknown>) {
    grid = document.createElement("data-grid") as DataGrid;
    for (const [name, value] of Object.entries(props)) {
        if (name in EVENTS)
            grid.addEventListener(EVENTS[name], (event) =>
                (value as (detail: unknown) => void)((event as CustomEvent).detail),
            );
        else Object.assign(grid, { [name]: value });
    }
    document.body.append(grid);
    const rerender = async (change: Record<string, unknown>) => {
        Object.assign(grid, change);
        await settled();
    };
    return { container: grid, rerender };
}
const rows = () => [...grid.querySelectorAll("tbody tr")];
const names = () => rows().map((r) => r.textContent!.match(/Cai|Ann|Bea/)![0]);
const status = (c: HTMLElement) => c.querySelector(".data-grid-status")!.textContent!.trim();
const table = () => grid.querySelector("[role=grid]")!;
const named = (name: string) =>
    [...grid.querySelectorAll<HTMLElement>("button, input")].find(
        (control) => (control.getAttribute("aria-label") ?? control.textContent!.trim()) === name,
    )!;
const click = (target: HTMLElement, keys: MouseEventInit = {}) =>
    target.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, ...keys }));
function type(value: string) {
    const search = grid.querySelector<HTMLInputElement>("input[type=search]")!;
    search.value = value;
    search.dispatchEvent(new Event("input", { bubbles: true }));
}

afterEach(() => {
    document.body.innerHTML = "";
    vi.restoreAllMocks();
    resetDevWarnings();
    localStorage.clear();
});

describe("the grid asks and does not do the work (§8.180)", () => {
    test("a sort is reported and leaves the row order alone", async () => {
        const onSortChange = vi.fn();
        mount({ ...base, onSortChange });
        click(named("Name"));
        expect(onSortChange).toHaveBeenCalledWith({ columnId: "name", direction: "ascending" });
        expect(named("Name").closest("th")!.getAttribute("aria-sort")).toBe("ascending");
        expect(names()).toEqual(["Cai", "Ann", "Bea"]);
    });

    test("a further sort key is reported and leaves the row order alone", async () => {
        const onThenByChange = vi.fn();
        mount({
            ...base,
            sort: { columnId: "ward", direction: "ascending" },
            onThenByChange,
        });
        click(named("Name"), { shiftKey: true });
        expect(onThenByChange).toHaveBeenCalledWith([{ columnId: "name", direction: "ascending" }]);
        expect(names()).toEqual(["Cai", "Ann", "Bea"]);
    });

    test("a search is reported and hides nothing, and rowFilter is not applied", async () => {
        const onFilterChange = vi.fn();
        mount({ ...base, onFilterChange, rowFilter: () => false });
        type("z");
        expect(onFilterChange).toHaveBeenCalledWith("z");
        expect(names()).toEqual(["Cai", "Ann", "Bea"]);
    });

    test("new rows are shown at once, in the order given, with holdOrder on", async () => {
        const { rerender } = mount({ ...base, holdOrder: true });
        await rerender({ rows: [PAGE[1], PAGE[2], PAGE[0]] });
        expect(names()).toEqual(["Ann", "Bea", "Cai"]);
    });

    test("the exported rows keep the server's order", async () => {
        const onCopy = vi.fn(() => false as const);
        mount({
            ...base,
            labels: { ...labels, copy: "Copy" },
            sort: { columnId: "name", direction: "ascending" },
            selectionMode: "multiple",
            selected: ["a", "c"],
            exportScope: "selected",
            onCopy,
        });
        click(named("Copy"));
        const [{ text, rowCount }] = onCopy.mock.calls[0] as unknown as [
            { text: string; rowCount: number },
        ];
        expect(rowCount).toBe(2);
        expect(text.indexOf("Cai")).toBeLessThan(text.indexOf("Ann"));
    });
});

describe("the whole set is counted, not the page (§8.181)", () => {
    test("aria-rowcount and the pager come from totalRows, and rows are numbered from their page", () => {
        mount({ ...base, page: 3 });
        expect(table().getAttribute("aria-rowcount")).toBe("41");
        expect(grid.querySelector(".data-grid-page-status")!.textContent).toBe(
            "Page 3 of 14 (40 rows)",
        );
        expect(names()).toEqual(["Cai", "Ann", "Bea"]);
        expect(rows().map((r) => r.getAttribute("aria-rowindex"))).toEqual(["8", "9", "10"]);
    });

    test("the pager reaches the last page, and each change is reported", async () => {
        const onPageChange = vi.fn();
        mount({ ...base, page: 13, onPageChange });
        click(named("Next"));
        expect(onPageChange.mock.calls).toEqual([[14]]);
        expect(named("Next").hasAttribute("disabled")).toBe(true);
    });

    test("a page longer than pageSize is shown whole: the grid cuts nothing from it", () => {
        mount({ ...base, pageSize: 2 });
        expect(names()).toEqual(["Cai", "Ann", "Bea"]);
    });

    test("with no total, the rows are all the server found and the grid pages them", async () => {
        mount({ ...base, totalRows: undefined, pageSize: 2 });
        expect(names()).toEqual(["Cai", "Ann"]);
        expect(table().getAttribute("aria-rowcount")).toBe("4");
        click(named("Next"));
        expect(names()).toEqual(["Bea"]);
    });

    test("a total with no pager still says how many rows there are", () => {
        mount({ ...base, pageSize: undefined });
        expect(table().getAttribute("aria-rowcount")).toBe("41");
        expect(rows()[0].getAttribute("aria-rowindex")).toBe("2");
    });

    test("in the grid's own mode totalRows changes nothing", () => {
        mount({ ...base, processing: "client", totalRows: 400 });
        expect(table().getAttribute("aria-rowcount")).toBe("4");
    });

    test("a row on a later page is selected by its own id, by checkbox and by Space", async () => {
        const onSelectionChange = vi.fn();
        mount({
            ...base,
            page: 3,
            selectionMode: "multiple",
            selected: ["x"],
            onSelectionChange,
        });
        const boxes = [...grid.querySelectorAll<HTMLInputElement>("tbody input[type=checkbox]")];
        click(boxes[1], { ctrlKey: true });
        expect(onSelectionChange).toHaveBeenLastCalledWith(["x", "a"]);
        click(named("Select the rows on this page"));
        expect(onSelectionChange.mock.lastCall![0].toSorted()).toEqual(["a", "b", "c", "x"]);
        const cell = grid.querySelectorAll<HTMLElement>("tbody tr")[2].querySelector("td")!;
        cell.focus();
        cell.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
        expect(onSelectionChange).toHaveBeenLastCalledWith(["b"]);
    });
});

describe("what is announced (§8.182)", () => {
    test("a search says nothing of the old rows, and gives the count when the new ones arrive", async () => {
        const { container, rerender } = mount({ ...base, page: 2 });
        type("a");
        expect(status(container)).toBe("");
        await rerender({ busy: true });
        expect(status(container)).toBe("");
        await rerender({ rows: [PAGE[1]], totalRows: 1, busy: false });
        expect(status(container)).toBe("Page 1 of 1 (1 rows)");
        // A refresh nobody searched for.
        await rerender({ rows: PAGE, totalRows: 40 });
        expect(status(container)).toBe("Page 1 of 1 (1 rows)");
    });

    test("the same for the column searched", async () => {
        const { container, rerender } = mount(base);
        const field = grid.querySelector<HTMLSelectElement>("select[aria-label='Search in']")!;
        field.value = "name";
        field.dispatchEvent(new Event("change", { bubbles: true }));
        expect(status(container)).toBe("");
        await rerender({ rows: [PAGE[0], PAGE[1]], totalRows: 2 });
        expect(status(container)).toBe("Page 1 of 1 (2 rows)");
    });

    test("nothing is said while loading, or when loading fails; the same rows again are an answer", async () => {
        const failed = () => "Not loaded";
        const { container, rerender } = mount(base);
        type("a");
        await rerender({ busy: true, totalRows: 5 });
        expect(status(container)).toBe("");
        await rerender({ busy: false, failed });
        expect(status(container)).toBe("");
        await rerender({ busy: true, failed: undefined });
        expect(status(container)).toBe("");
        await rerender({ busy: false });
        expect(status(container)).toBe("Page 1 of 2 (5 rows)");
    });

    test("a search that failed gives no count, and the retry does", async () => {
        const failed = () => "Not loaded";
        const { container, rerender } = mount(base);
        type("a");
        await rerender({ failed });
        expect(status(container)).toBe("");
        await rerender({ failed: undefined, rows: [PAGE[1]], totalRows: 1 });
        expect(status(container)).toBe("Page 1 of 1 (1 rows)");
    });

    test("rows that arrive with no search asked for are not announced", async () => {
        const { container, rerender } = mount(base);
        await rerender({ rows: [PAGE[1]], totalRows: 1 });
        expect(status(container)).toBe("");
    });
});

describe("what the application must be told, and the developer (§8.183)", () => {
    test("a search returns to page 1 and says so, once", async () => {
        const onPageChange = vi.fn();
        mount({ ...base, page: 4, onPageChange });
        type("a");
        type("an");
        expect(onPageChange.mock.calls).toEqual([[1]]);
    });

    test("a saved sort is reported when it is restored, in server mode only", () => {
        const sort = { columnId: "ward", direction: "descending" };
        localStorage.setItem("p88", JSON.stringify({ version: 1, sort }));
        const [asked, own] = [vi.fn(), vi.fn()];
        mount({ ...base, storageKey: "p88", onSortChange: asked });
        mount({ ...base, processing: "client", storageKey: "p88", onSortChange: own });
        expect(asked.mock.calls).toEqual([[sort]]);
        expect(own).not.toHaveBeenCalled();
    });

    test("a selection with no rowId is warned of, in server mode only", async () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        const props = { ...base, rowId: undefined, selectionMode: "multiple" as const };
        mount({ ...props, processing: "client" });
        mount({ ...props, selectionMode: "none" });
        mount({ ...base, selectionMode: "multiple" });
        await settled();
        expect(warn).not.toHaveBeenCalled();
        mount(props);
        await settled();
        expect(warn.mock.calls.flat().join()).toContain("DataGrid has no rowId");
    });
});

describe("properties set one after another", () => {
    test("a rowId given after the rows is used", () => {
        const onSelectionChange = vi.fn();
        const props = { ...base, rowId: undefined, selectionMode: "multiple", onSelectionChange };
        mount(props);
        grid.rowId = base.rowId;
        click(grid.querySelectorAll<HTMLInputElement>("tbody input[type=checkbox]")[1]);
        expect(onSelectionChange).toHaveBeenLastCalledWith(["a"]);
    });

    test("a rowId given later in the same script is not warned of", async () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        mount({ ...base, rowId: undefined, selectionMode: "multiple" });
        grid.rowId = base.rowId;
        await settled();
        expect(warn).not.toHaveBeenCalled();
    });

    test("the search itself is no answer; the same rows and total are, once loading ends", async () => {
        const { rerender } = mount(base);
        type("a");
        await settled();
        grid.label = "Patients on the ward";
        await settled();
        expect(status(grid)).toBe("");
        await rerender({ busy: true });
        expect(status(grid)).toBe("");
        await rerender({ busy: false });
        expect(status(grid)).toBe("Page 1 of 14 (40 rows)");
    });

    test("only the last total is announced, and a listener may answer at once", async () => {
        const said: string[] = [];
        mount({
            ...base,
            page: 2,
            onFilterChange: () => {
                grid.rows = [PAGE[1]];
                grid.totalRows = 1;
            },
        });
        type("a");
        const line = grid.querySelector(".data-grid-status")!;
        said.push(line.textContent!);
        await settled();
        said.push(status(grid));
        expect(said).toEqual(["", "Page 1 of 1 (1 rows)"]);
    });
});
