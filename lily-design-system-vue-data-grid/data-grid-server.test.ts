// Server mode (spec §8.180 to §8.183, tasks.md P88-T1): the application's server filters, sorts and pages; the grid only asks.
import { cleanup, fireEvent, render, screen, within } from "@testing-library/vue";
import { h, nextTick, shallowRef } from "vue";
import { afterEach, describe, expect, test, vi } from "vitest";

import DataGrid from "./DataGrid.vue";
import { resetDevWarnings } from "./dev-warning";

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
const base: Record<string, unknown> = {
    label: "Patients",
    columns,
    rows: PAGE,
    rowId: (row: Record<string, unknown>) => String(row.id),
    processing: "server",
    totalRows: 40,
    pageSize: 3,
    labels,
    warnMissingLabels: false,
};
type Props = Record<string, unknown>;

/** Mounts the grid with `v-model` on every model, each change told to `onUpdate:…` too; `rerender` changes only what it is given. */
function mount(props: Props) {
    const now = shallowRef<Props>(props);
    const models = ["sort", "thenBy", "filter", "filterField", "page", "selected"].map((name) => [
        `onUpdate:${name}`,
        (value: unknown) => {
            (props[`onUpdate:${name}`] as ((value: unknown) => void) | undefined)?.(value);
            now.value = { ...now.value, [name]: value };
        },
    ]);
    const { container } = render({
        render() {
            const { failed, ...rest } = now.value;
            return h(
                DataGrid,
                { ...rest, ...Object.fromEntries(models) } as never,
                failed ? { failed: () => failed } : {},
            );
        },
    });
    return {
        container: container as HTMLElement,
        async rerender(change: Props) {
            now.value = { ...now.value, ...change };
            await nextTick();
        },
    };
}
const names = () =>
    screen
        .getAllByRole("row")
        .slice(1)
        .map((r) =>
            within(r)
                .getAllByRole("gridcell")
                .find((c) => /^[A-Z]/.test(c.textContent!.trim()))!
                .textContent!.trim(),
        );
const status = (c: HTMLElement) => c.querySelector(".data-grid-status")!.textContent!.trim();
const table = () => screen.getByRole("grid");

afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    resetDevWarnings();
    localStorage.clear();
});

describe("the grid asks and does not do the work (§8.180)", () => {
    test("a sort is reported and leaves the row order alone", async () => {
        const onSortChange = vi.fn();
        mount({ ...base, "onUpdate:sort": onSortChange });
        await fireEvent.click(screen.getByRole("button", { name: "Name" }));
        expect(onSortChange).toHaveBeenCalledWith({ columnId: "name", direction: "ascending" });
        expect(screen.getByRole("columnheader", { name: "Name" }).getAttribute("aria-sort")).toBe(
            "ascending",
        );
        expect(names()).toEqual(["Cai", "Ann", "Bea"]);
    });

    test("a further sort key is reported and leaves the row order alone", async () => {
        const onThenByChange = vi.fn();
        mount({
            ...base,
            sort: { columnId: "ward", direction: "ascending" },
            "onUpdate:thenBy": onThenByChange,
        });
        await fireEvent.click(screen.getByRole("button", { name: "Name" }), { shiftKey: true });
        expect(onThenByChange).toHaveBeenCalledWith([{ columnId: "name", direction: "ascending" }]);
        expect(names()).toEqual(["Cai", "Ann", "Bea"]);
    });

    test("a search is reported and hides nothing, and rowFilter is not applied", async () => {
        const onFilterChange = vi.fn();
        mount({ ...base, "onUpdate:filter": onFilterChange, rowFilter: () => false });
        await fireEvent.input(screen.getByRole("searchbox"), { target: { value: "z" } });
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
            copyHandler: onCopy,
        });
        await fireEvent.click(screen.getByRole("button", { name: "Copy" }));
        const [{ text, rowCount }] = onCopy.mock.calls[0] as unknown as [
            { text: string; rowCount: number },
        ];
        expect(rowCount).toBe(2);
        expect(text.indexOf("Cai")).toBeLessThan(text.indexOf("Ann"));
    });
});

describe("the whole set is counted, not the page (§8.181)", () => {
    test("aria-rowcount and the pager come from totalRows, and rows are numbered from their page", async () => {
        mount({ ...base, page: 3 });
        expect(table().getAttribute("aria-rowcount")).toBe("41");
        screen.getByText("Page 3 of 14 (40 rows)");
        expect(names()).toEqual(["Cai", "Ann", "Bea"]);
        expect(
            screen
                .getAllByRole("row")
                .slice(1)
                .map((r) => r.getAttribute("aria-rowindex")),
        ).toEqual(["8", "9", "10"]);
    });

    test("the pager reaches the last page, and each change is reported", async () => {
        const onPageChange = vi.fn();
        mount({ ...base, page: 13, "onUpdate:page": onPageChange });
        await fireEvent.click(screen.getByRole("button", { name: "Next" }));
        expect(onPageChange.mock.calls).toEqual([[14]]);
        expect(screen.getByRole("button", { name: "Next" }).hasAttribute("disabled")).toBe(true);
    });

    test("a page longer than pageSize is shown whole: the grid cuts nothing from it", async () => {
        mount({ ...base, pageSize: 2 });
        expect(names()).toEqual(["Cai", "Ann", "Bea"]);
    });

    test("with no total, the rows are all the server found and the grid pages them", async () => {
        mount({ ...base, totalRows: undefined, pageSize: 2 });
        expect(names()).toEqual(["Cai", "Ann"]);
        expect(table().getAttribute("aria-rowcount")).toBe("4");
        await fireEvent.click(screen.getByRole("button", { name: "Next" }));
        expect(names()).toEqual(["Bea"]);
    });

    test("a total with no pager still says how many rows there are", async () => {
        mount({ ...base, pageSize: undefined });
        expect(table().getAttribute("aria-rowcount")).toBe("41");
        expect(screen.getAllByRole("row")[1].getAttribute("aria-rowindex")).toBe("2");
    });

    test("in the grid's own mode totalRows changes nothing", async () => {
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
            "onUpdate:selected": onSelectionChange,
        });
        const boxes = screen.getAllByRole("checkbox", { name: /^Select (?!the)/ });
        await fireEvent.click(boxes[1], { ctrlKey: true });
        expect(onSelectionChange).toHaveBeenLastCalledWith(["x", "a"]);
        await fireEvent.click(
            screen.getByRole("checkbox", { name: "Select the rows on this page" }),
        );
        expect(onSelectionChange.mock.lastCall![0].toSorted()).toEqual(["a", "b", "c", "x"]);
        const cell = boxes[2].closest<HTMLElement>("td")!;
        cell.focus();
        await fireEvent.keyDown(cell, { key: " " });
        expect(onSelectionChange).toHaveBeenLastCalledWith(["b"]);
    });
});

describe("what is announced (§8.182)", () => {
    test("a search says nothing of the old rows, and gives the count when the new ones arrive", async () => {
        const { container, rerender } = mount({ ...base, page: 2 });
        await fireEvent.input(screen.getByRole("searchbox"), { target: { value: "a" } });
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
        await fireEvent.change(screen.getByRole("combobox", { name: "Search in" }), {
            target: { value: "name" },
        });
        expect(status(container)).toBe("");
        await rerender({ rows: [PAGE[0], PAGE[1]], totalRows: 2 });
        expect(status(container)).toBe("Page 1 of 1 (2 rows)");
    });

    test("nothing is said while loading, or when loading fails; the same rows again are an answer", async () => {
        const failed = "Not loaded";
        const { container, rerender } = mount(base);
        await fireEvent.input(screen.getByRole("searchbox"), { target: { value: "a" } });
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
        const failed = "Not loaded";
        const { container, rerender } = mount(base);
        await fireEvent.input(screen.getByRole("searchbox"), { target: { value: "a" } });
        await rerender({ failed });
        expect(status(container)).toBe("");
        await rerender({ failed: undefined, rows: [PAGE[1]], totalRows: 1 });
        expect(status(container)).toBe("Page 1 of 1 (1 rows)");
    });

    test("the same rows in a new array are not an answer (an array built on every render)", async () => {
        const { container, rerender } = mount(base);
        await fireEvent.input(screen.getByRole("searchbox"), { target: { value: "a" } });
        await rerender({ rows: PAGE.map((row) => ({ ...row })) });
        expect(status(container)).toBe("");
        await rerender({ rows: [PAGE[1]], totalRows: 1 });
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
        mount({ ...base, page: 4, "onUpdate:page": onPageChange });
        for (const value of ["a", "an"])
            await fireEvent.input(screen.getByRole("searchbox"), { target: { value } });
        expect(onPageChange.mock.calls).toEqual([[1]]);
    });

    test("a saved sort is reported when it is restored", async () => {
        const sort = { columnId: "ward", direction: "descending" };
        localStorage.setItem("p88", JSON.stringify({ version: 1, sort }));
        const onSortChange = vi.fn();
        mount({ ...base, storageKey: "p88", "onUpdate:sort": onSortChange });
        expect(onSortChange.mock.calls).toEqual([[sort]]);
        expect(names()).toEqual(["Cai", "Ann", "Bea"]);
    });

    test("a selection with no rowId is warned of, in server mode only", async () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        const props = { ...base, rowId: undefined, selectionMode: "multiple" as const };
        mount({ ...props, processing: "client" });
        mount({ ...props, selectionMode: "none" });
        mount({ ...base, selectionMode: "multiple" });
        expect(warn).not.toHaveBeenCalled();
        mount(props);
        expect(warn.mock.calls.flat().join()).toContain("DataGrid has no rowId");
    });
});
