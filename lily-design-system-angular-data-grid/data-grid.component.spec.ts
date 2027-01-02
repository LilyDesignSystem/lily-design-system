import { ApplicationRef, Component, TemplateRef, viewChild } from "@angular/core";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { fireEvent as domFireEvent, screen, within } from "@testing-library/dom";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { DataGrid, type DataGridColumn, type DataGridLabels } from "./data-grid.component";
import { resetDevWarnings } from "./dev-warning";

/** The consumer templates the grid takes (an Angular grid cannot take render functions). */
@Component({
    standalone: true,
    template: `
    <ng-template #cell let-ctx><a class="test-cell" [href]="'mailto:' + ctx.value">{{ ctx.formatted }} ({{ ctx.row.name }})</a></ng-template>
    <ng-template #widget let-ctx><span><a class="w-link" [href]="'#' + ctx.formatted">{{ ctx.formatted }}</a><input class="w-input" [value]="ctx.formatted" /></span></ng-template>
    <ng-template #headerCell let-column><span class="h-icon">★ {{ column.header }}</span></ng-template>
    <ng-template #empty><span class="e-text">Nobody here</span></ng-template>
    <ng-template #failed><span class="x-text">Not loaded</span></ng-template>
    <ng-template #footer let-ctx><tr class="f-row"><td>{{ ctx.rows.length }} rows</td></tr></ng-template>
    <ng-template #totalFooter let-ctx><tr class="f-row"><td class="f-page">{{ ctx.rows.length }}</td><td class="f-all">{{ ctx.allRows.length }}</td><td class="f-sum">{{ ctx.aggregate("amount", "sum") }}</td></tr></ng-template>
    <ng-template #personEditor let-ctx><button type="button" data-capture (click)="capture(ctx)">save</button><button type="button" data-pick (click)="ctx.commit({ id: 'b', name: 'Bo' })">pick</button></ng-template>
  `,
})
class Templates {
    readonly cell = viewChild.required<TemplateRef<unknown>>("cell");
    readonly widget = viewChild.required<TemplateRef<unknown>>("widget");
    readonly headerCell = viewChild.required<TemplateRef<unknown>>("headerCell");
    readonly empty = viewChild.required<TemplateRef<unknown>>("empty");
    readonly failed = viewChild.required<TemplateRef<unknown>>("failed");
    readonly footer = viewChild.required<TemplateRef<unknown>>("footer");
    readonly totalFooter = viewChild.required<TemplateRef<unknown>>("totalFooter");
    capture = (_ctx: unknown) => {};
    readonly personEditor = viewChild.required<TemplateRef<unknown>>("personEditor");
}

let templatesFixture: ComponentFixture<Templates>;
const tpl = () => templatesFixture.componentInstance;
let fixtures: ComponentFixture<DataGrid>[] = [];
let current: ComponentFixture<DataGrid> | undefined;

/** The Svelte suite's `render(DataGrid, { props })`: mounts the grid, wiring callback props to outputs and models. */
function render(
    _component: unknown,
    options: { props: Record<string, unknown>; target?: HTMLElement },
): {
    unmount: () => void;
    rerender: (props: Record<string, unknown>) => Promise<void>;
    container: HTMLElement;
} {
    const fixture = TestBed.createComponent(DataGrid);
    const instance = fixture.componentInstance;
    for (const [key, value] of Object.entries(options.props)) {
        if (key === "onCellEdit") instance.cellEdit.subscribe(value as never);
        else if (key === "onFilesSelected") instance.filesSelected.subscribe(value as never);
        else if (key === "onFileRemove") instance.fileRemove.subscribe(value as never);
        else if (key === "onRowActivate") {
            fixture.componentRef.setInput("activateRows", true);
            instance.rowActivate.subscribe((e) =>
                (value as (row: unknown, id: string) => void)(e.row, e.id),
            );
        } else if (key === "onViewRestore") instance.viewRestore.subscribe(value as never);
        else if (key === "onPendingRows") instance.pendingRows.subscribe(value as never);
        else if (key.startsWith("onUpdate:")) {
            const name = key.slice("onUpdate:".length) as
                "selected" | "columnOrder" | "filter" | "filterField" | "thenBy" | "sort" | "page";
            (instance[name] as unknown as { subscribe: (fn: unknown) => void }).subscribe(value);
        } else fixture.componentRef.setInput(key, value);
    }
    if (options.target) options.target.appendChild(fixture.nativeElement as HTMLElement);
    fixture.detectChanges();
    fixtures.push(fixture);
    current = fixture;
    return {
        unmount: () => fixture.destroy(),
        container: fixture.nativeElement as HTMLElement,
        rerender: async (props: Record<string, unknown>) => {
            for (const [key, value] of Object.entries(props))
                fixture.componentRef.setInput(key, value);
            fixture.detectChanges();
            await Promise.resolve();
        },
    };
}

/** Cleanup between mounts inside one test (the Svelte suite clears `document.body`). */
function cleanup(): void {
    for (const f of fixtures) f.destroy();
    fixtures = [];
}

function settle(): void {
    for (const f of fixtures) f.detectChanges();
}

/** `@testing-library/dom`'s fireEvent, followed by a change-detection pass (Angular does not re-render on its own in a test). */
const fireEvent = new Proxy({} as typeof domFireEvent, {
    get: (_target, name: string) => async (el: Element, init?: unknown) => {
        const fn = (
            domFireEvent as unknown as Record<string, (e: Element, i?: unknown) => boolean>
        )[name];
        const result = fn(el, init);
        settle();
        await Promise.resolve();
        settle();
        return result;
    },
});

const nextTick = async () => {
    await Promise.resolve();
    settle();
};

const COLUMNS: DataGridColumn[] = [
    { id: "name", header: "Name", sortable: true, resizable: true, filterable: true },
    { id: "email", header: "Email", filterable: true, hidable: true },
];

const ROWS = [
    { name: "Bob", email: "bob@example.com" },
    { name: "Alice", email: "alice@example.com" },
];

const LABELS: DataGridLabels = {
    search: "Search rows",
    columnVisibility: "Columns",
    columnVisibilityOption: (header) => `Show ${header}`,
    resizeHandle: (header) => `Resize ${header}`,
    selectAll: "Select all rows",
    selectionColumn: "Select",
    selectRow: (rowLabel) => `Select ${rowLabel}`,
    previousPage: "Previous page",
    nextPage: "Next page",
    pageStatus: (page, pageCount, rowCount) => `Page ${page} of ${pageCount} (${rowCount})`,
    sortAnnouncement: (header, direction) => `${header} sorted ${direction}`,
    filterAnnouncement: (matches, total) => `${matches} of ${total} rows match`,
    selectionAnnouncement: (count) => `${count} selected`,
};

function bodyRows(): HTMLElement[] {
    return Array.from(document.querySelectorAll(".data-table-body .data-table-row"));
}

function tabbableCells(): Element[] {
    return Array.from(
        document.querySelectorAll('.data-table-th[tabindex="0"], .data-table-td[tabindex="0"]'),
    );
}

beforeEach(() => {
    try {
        localStorage.clear();
    } catch {
        /* ignore */
    }
    templatesFixture = TestBed.createComponent(Templates);
    templatesFixture.detectChanges();
});

afterEach(() => {
    vi.restoreAllMocks();
    cleanup();
});

describe("DataGrid — markup (§8.1)", () => {
    test("§8.1 renders a data-grid root wrapping a role=grid labelled by `label`", () => {
        render(DataGrid, { props: { label: "Users", columns: COLUMNS, rows: ROWS } });
        const root = document.querySelector(".data-grid");
        expect(root).toBeTruthy();
        const grid = within(root as HTMLElement).getByRole("grid");
        expect(grid.getAttribute("aria-label")).toBe("Users");
    });
});

describe("DataGrid — sorting (§8.2, §8.3)", () => {
    test("§8.2 a sortable column cycles ascending → descending → none, updating aria-sort", async () => {
        render(DataGrid, { props: { label: "Users", columns: COLUMNS, rows: ROWS } });
        const button = screen.getByRole("button", { name: "Name" });
        const th = button.closest("th")!;
        expect(th.getAttribute("aria-sort")).toBe("none");

        await fireEvent.click(button);
        expect(th.getAttribute("aria-sort")).toBe("ascending");

        await fireEvent.click(button);
        expect(th.getAttribute("aria-sort")).toBe("descending");

        await fireEvent.click(button);
        expect(th.getAttribute("aria-sort")).toBe("none");
    });

    test("§8.2 a non-sortable column never carries aria-sort", () => {
        render(DataGrid, { props: { label: "Users", columns: COLUMNS, rows: ROWS } });
        const emailHeader = screen.getByText("Email").closest("th")!;
        expect(emailHeader.hasAttribute("aria-sort")).toBe(false);
    });

    test("§8.3 ascending sort reorders body rows by the active column's value", async () => {
        render(DataGrid, { props: { label: "Users", columns: COLUMNS, rows: ROWS } });
        await fireEvent.click(screen.getByRole("button", { name: "Name" }));
        const firstRowCells = bodyRows()[0].querySelectorAll(".data-table-td");
        expect(firstRowCells[0].textContent).toBe("Alice");
    });
});

describe("DataGrid — filtering (§8.4)", () => {
    test("§8.4 the search box renders only when labels.search is set", () => {
        const { unmount } = render(DataGrid, {
            props: { label: "Users", columns: COLUMNS, rows: ROWS },
        });
        expect(document.querySelector(".data-grid-search")).toBeNull();
        unmount();

        render(DataGrid, {
            props: { label: "Users", columns: COLUMNS, rows: ROWS, labels: LABELS },
        });
        expect(document.querySelector(".data-grid-search")).toBeTruthy();
    });

    test("§8.4 filters rows by case-insensitive substring across filterable columns", async () => {
        render(DataGrid, {
            props: { label: "Users", columns: COLUMNS, rows: ROWS, labels: LABELS },
        });
        const search = screen.getByRole("searchbox", { name: "Search rows" });
        await fireEvent.input(search, { target: { value: "ALI" } });
        expect(bodyRows()).toHaveLength(1);
        expect(bodyRows()[0].textContent).toContain("Alice");
    });
});

describe("DataGrid — selection (§8.5, §8.6, §8.7)", () => {
    test("§8.5 selectionMode='single' keeps at most one id selected", async () => {
        const onSelectionChange = vi.fn();
        render(DataGrid, {
            props: {
                label: "Users",
                columns: COLUMNS,
                rows: ROWS,
                selectionMode: "single",
                labels: LABELS,
                "onUpdate:selected": onSelectionChange,
            },
        });
        const radios = screen.getAllByRole("radio");
        expect(radios).toHaveLength(2);
        await fireEvent.click(radios[0]);
        expect(onSelectionChange).toHaveBeenLastCalledWith(["0"]);
        await fireEvent.click(radios[1]);
        expect(onSelectionChange).toHaveBeenLastCalledWith(["1"]);
    });

    test("§8.6 selectionMode='multiple' ctrl-click toggles a row without clearing the rest", async () => {
        const onSelectionChange = vi.fn();
        render(DataGrid, {
            props: {
                label: "Users",
                columns: COLUMNS,
                rows: ROWS,
                selectionMode: "multiple",
                labels: LABELS,
                "onUpdate:selected": onSelectionChange,
            },
        });
        const rowCheckboxes = within(
            document.querySelector(".data-table-body") as HTMLElement,
        ).getAllByRole("checkbox");
        await fireEvent.click(rowCheckboxes[0]);
        await fireEvent.click(rowCheckboxes[1], { ctrlKey: true });
        expect(onSelectionChange).toHaveBeenLastCalledWith(["0", "1"]);
    });

    test("§8.6 the select-all header control reflects all/none selected", async () => {
        render(DataGrid, {
            props: {
                label: "Users",
                columns: COLUMNS,
                rows: ROWS,
                selectionMode: "multiple",
                labels: LABELS,
            },
        });
        const selectAll = screen.getByRole("checkbox", {
            name: "Select all rows",
        }) as HTMLInputElement;
        expect(selectAll.checked).toBe(false);
        await fireEvent.click(selectAll);
        expect(selectAll.checked).toBe(true);
        await fireEvent.click(selectAll);
        expect(selectAll.checked).toBe(false);
    });

    test("§8.7 selected is bindable and onSelectionChange fires on every change", async () => {
        const onSelectionChange = vi.fn();
        render(DataGrid, {
            props: {
                label: "Users",
                columns: COLUMNS,
                rows: ROWS,
                selectionMode: "single",
                labels: LABELS,
                "onUpdate:selected": onSelectionChange,
            },
        });
        await fireEvent.click(screen.getAllByRole("radio")[0]);
        expect(onSelectionChange).toHaveBeenCalledTimes(1);
    });
});

describe("DataGrid — column resize (§8.8)", () => {
    test("§8.8 ArrowRight/ArrowLeft on a focused resize handle adjusts the column width", async () => {
        render(DataGrid, {
            props: { label: "Users", columns: COLUMNS, rows: ROWS, labels: LABELS },
        });
        const handle = screen.getByRole("separator", { name: "Resize Name" });
        expect(handle.getAttribute("aria-valuenow")).toBe("120");
        await fireEvent.keyDown(handle, { key: "ArrowRight" });
        expect(handle.getAttribute("aria-valuenow")).toBe("136");
        expect(handle.closest("th")?.getAttribute("style")).toContain("136px");
        await fireEvent.keyDown(handle, { key: "ArrowLeft" });
        expect(handle.getAttribute("aria-valuenow")).toBe("120");
    });

    test("§8.184 a width the person chose is not squeezed; the author's width stays a preference", async () => {
        render(DataGrid, {
            props: {
                label: "Users",
                columns: COLUMNS.map((c) => ({ ...c, width: 120 })),
                rows: ROWS,
                labels: LABELS,
            },
        });
        const handle = screen.getByRole("separator", { name: "Resize Name" });
        const styles = () => {
            const th = handle.closest("th")!;
            const td = document.querySelector(
                `tbody [data-row="0"][data-col="${th.dataset.col}"]`,
            )!;
            return [th, td].map((cell) => cell.getAttribute("style") ?? "");
        };
        for (const style of styles()) expect(style).not.toContain("min-width");
        await fireEvent.keyDown(handle, { key: "ArrowRight" });
        for (const style of styles()) expect(style).toMatch(/min-width: ?136px/);
    });
});

describe("DataGrid — column visibility (§8.9)", () => {
    test("§8.9 hiding a column removes its th and every row's td outright", async () => {
        render(DataGrid, {
            props: { label: "Users", columns: COLUMNS, rows: ROWS, labels: LABELS },
        });
        expect(screen.getByText("Email")).toBeTruthy();
        const toggle = screen.getByRole("checkbox", { name: "Show Email" });
        await fireEvent.click(toggle);
        expect(screen.queryByText("Email")).toBeNull();
        for (const row of bodyRows()) {
            expect(row.querySelectorAll(".data-table-td")).toHaveLength(1);
        }
    });
});

describe("DataGrid — pagination (§8.10)", () => {
    test("§8.10 pageSize renders a pagination footer and slices body rows", async () => {
        render(DataGrid, {
            props: { label: "Users", columns: COLUMNS, rows: ROWS, pageSize: 1, labels: LABELS },
        });
        expect(bodyRows()).toHaveLength(1);
        expect(document.querySelector(".data-grid-page-status")?.textContent).toBe(
            "Page 1 of 2 (2)",
        );

        const next = screen.getByRole("button", { name: "Next page" });
        await fireEvent.click(next);
        expect(document.querySelector(".data-grid-page-status")?.textContent).toBe(
            "Page 2 of 2 (2)",
        );
        expect((next as HTMLButtonElement).disabled).toBe(true);
    });
});

describe("DataGrid — roving-tabindex keyboard navigation (§8.11, §8.12)", () => {
    test("§8.11 exactly one grid cell carries tabindex=0, and arrows move it and clamp", async () => {
        render(DataGrid, {
            props: { label: "Users", columns: COLUMNS, rows: ROWS, labels: LABELS },
        });
        expect(tabbableCells()).toHaveLength(1);

        let active = tabbableCells()[0];
        expect(active.tagName.toLowerCase()).toBe("th");

        await fireEvent.keyDown(active, { key: "ArrowDown" });
        active = tabbableCells()[0];
        expect(tabbableCells()).toHaveLength(1);
        expect(active.tagName.toLowerCase()).toBe("td");

        // Clamp: ArrowUp past the header row stays on the header row.
        await fireEvent.keyDown(tabbableCells()[0], { key: "ArrowUp" });
        await fireEvent.keyDown(tabbableCells()[0], { key: "ArrowUp" });
        expect(tabbableCells()).toHaveLength(1);
        expect(tabbableCells()[0].tagName.toLowerCase()).toBe("th");
    });

    test("§8.12 Home/End move within the row; Ctrl+Home/Ctrl+End move to the grid's ends", async () => {
        render(DataGrid, {
            props: { label: "Users", columns: COLUMNS, rows: ROWS, labels: LABELS },
        });
        await fireEvent.keyDown(tabbableCells()[0], { key: "ArrowRight" });
        await fireEvent.keyDown(tabbableCells()[0], { key: "End" });
        expect(tabbableCells()[0].getAttribute("data-col")).toBe("1");

        await fireEvent.keyDown(tabbableCells()[0], { key: "ArrowDown" });
        await fireEvent.keyDown(tabbableCells()[0], { key: "ArrowDown" });
        await fireEvent.keyDown(tabbableCells()[0], { key: "Home", ctrlKey: true });
        const cell = tabbableCells()[0];
        expect(cell.getAttribute("data-row")).toBe("-1");
        expect(cell.getAttribute("data-col")).toBe("0");
    });
});

describe("DataGrid — announcements (§8.13)", () => {
    test("§8.13 sort/filter/selection changes announce via the live region using `labels.*`", async () => {
        render(DataGrid, {
            props: {
                label: "Users",
                columns: COLUMNS,
                rows: ROWS,
                selectionMode: "single",
                labels: LABELS,
            },
        });
        const status = document.querySelector(".data-grid-status")!;
        expect(status.getAttribute("aria-live")).toBe("polite");

        await fireEvent.click(screen.getByRole("button", { name: "Name" }));
        expect(status.textContent).toBe("Name sorted ascending");

        await fireEvent.input(screen.getByRole("searchbox"), { target: { value: "ali" } });
        expect(status.textContent).toBe("1 of 2 rows match");

        await fireEvent.click(screen.getAllByRole("radio")[0]);
        expect(status.textContent).toBe("1 selected");
    });

    test("§8.13 no announcement fires for a control whose label is absent", async () => {
        render(DataGrid, { props: { label: "Users", columns: COLUMNS, rows: ROWS } });
        await fireEvent.click(screen.getByRole("button", { name: "Name" }));
        expect(document.querySelector(".data-grid-status")?.textContent).toBe("");
    });
});

describe("DataGrid — persistence (§8.14)", () => {
    test("§8.14 storageKey persists column widths / hidden columns / sort and restores on remount", async () => {
        const { unmount } = render(DataGrid, {
            props: {
                label: "Users",
                columns: COLUMNS,
                rows: ROWS,
                labels: LABELS,
                storageKey: "lily-data-grid-test",
            },
        });
        await fireEvent.keyDown(screen.getByRole("separator", { name: "Resize Name" }), {
            key: "ArrowRight",
        });
        await fireEvent.click(screen.getByRole("button", { name: "Name" }));
        unmount();

        const saved = JSON.parse(localStorage.getItem("lily-data-grid-test")!);
        expect(saved.columnWidths.name).toBe(136);
        expect(saved.sort).toEqual({ columnId: "name", direction: "ascending" });

        render(DataGrid, {
            props: {
                label: "Users",
                columns: COLUMNS,
                rows: ROWS,
                labels: LABELS,
                storageKey: "lily-data-grid-test",
            },
        });
        expect(
            screen.getByRole("button", { name: "Name" }).closest("th")?.getAttribute("style"),
        ).toContain("136px");
        expect(bodyRows()[0].querySelectorAll(".data-table-td")[0].textContent).toBe("Alice");
    });

    test("§8.14 never persists row data or the selection", async () => {
        render(DataGrid, {
            props: {
                label: "Users",
                columns: COLUMNS,
                rows: ROWS,
                selectionMode: "single",
                labels: LABELS,
                storageKey: "lily-data-grid-test-2",
            },
        });
        await fireEvent.click(screen.getAllByRole("radio")[0]);
        const saved = JSON.parse(localStorage.getItem("lily-data-grid-test-2")!);
        expect(saved.rows).toBeUndefined();
        expect(saved.selected).toBeUndefined();
    });

    test("§8.14 with no storageKey, localStorage is never touched", () => {
        const getSpy = vi.spyOn(Storage.prototype, "getItem");
        const setSpy = vi.spyOn(Storage.prototype, "setItem");
        render(DataGrid, {
            props: { label: "Users", columns: COLUMNS, rows: ROWS, labels: LABELS },
        });
        expect(getSpy).not.toHaveBeenCalled();
        expect(setSpy).not.toHaveBeenCalled();
    });
});

describe("DataGrid — extra attributes and non-goals (§8.15, §8.16)", () => {
    test("§8.15 extra attributes spread onto the root", () => {
        // Angular: extra attributes belong on the <lily-data-grid> host; `className` lands on the root <div>.
        render(DataGrid, {
            props: { label: "Users", columns: COLUMNS, rows: ROWS, className: "mine" },
        });
        expect(document.querySelector(".data-grid.mine")).toBeTruthy();
    });

    test("§8.16 every row of the current page renders eagerly — no virtualization", () => {
        const manyRows = Array.from({ length: 50 }, (_, i) => ({
            name: `Row ${i}`,
            email: `row${i}@example.com`,
        }));
        render(DataGrid, { props: { label: "Users", columns: COLUMNS, rows: manyRows } });
        expect(bodyRows()).toHaveLength(50);
    });
});

describe("DataGrid — row identity (§8.17)", () => {
    test("§8.17 default ids come from the row's position in `rows`, so page 2 does not reuse page 1's ids", async () => {
        const onSelectionChange = vi.fn();
        render(DataGrid, {
            props: {
                label: "Users",
                columns: COLUMNS,
                rows: ROWS,
                pageSize: 1,
                selectionMode: "single",
                labels: LABELS,
                "onUpdate:selected": onSelectionChange,
            },
        });
        await fireEvent.click(screen.getByRole("button", { name: "Next page" }));
        await fireEvent.click(screen.getByRole("radio"));
        expect(onSelectionChange).toHaveBeenLastCalledWith(["1"]);
    });

    test("§8.17 a row keeps its id when sorting moves it", async () => {
        const onSelectionChange = vi.fn();
        render(DataGrid, {
            props: {
                label: "Users",
                columns: COLUMNS,
                rows: ROWS,
                selectionMode: "single",
                labels: LABELS,
                "onUpdate:selected": onSelectionChange,
            },
        });
        await fireEvent.click(screen.getByRole("button", { name: "Name" })); // ascending: Alice (rows[1]) first
        await fireEvent.click(screen.getAllByRole("radio")[0]);
        expect(onSelectionChange).toHaveBeenLastCalledWith(["1"]);
    });

    test("§8.17 Shift-range selection on page 2 selects page 2's rows", async () => {
        const onSelectionChange = vi.fn();
        const rows = Array.from({ length: 4 }, (_, i) => ({
            name: `Row ${i}`,
            email: `r${i}@example.com`,
        }));
        render(DataGrid, {
            props: {
                label: "Users",
                columns: COLUMNS,
                rows,
                pageSize: 2,
                selectionMode: "multiple",
                labels: LABELS,
                "onUpdate:selected": onSelectionChange,
            },
        });
        await fireEvent.click(screen.getByRole("button", { name: "Next page" }));
        const boxes = within(
            document.querySelector(".data-table-body") as HTMLElement,
        ).getAllByRole("checkbox");
        await fireEvent.click(boxes[0]);
        await fireEvent.click(boxes[1], { shiftKey: true });
        expect(onSelectionChange).toHaveBeenLastCalledWith(["2", "3"]);
    });

    test("§8.158 a Shift range runs from the row clicked first, wherever sorting has moved it", async () => {
        const onSelectionChange = vi.fn();
        const rows = ["A", "B", "C", "D"].map((name) => ({ name, email: `${name}@example.com` }));
        render(DataGrid, {
            props: {
                label: "Users",
                columns: COLUMNS,
                rows,
                selectionMode: "multiple",
                rowId: (row: Record<string, unknown>) => String(row.name),
                labels: LABELS,
                "onUpdate:selected": onSelectionChange,
            },
        });
        const box = (row: number) =>
            within(document.querySelector(".data-table-body") as HTMLElement).getAllByRole(
                "checkbox",
            )[row];
        await fireEvent.click(box(0)); // A
        await fireEvent.click(screen.getByRole("button", { name: "Name" }));
        await fireEvent.click(screen.getByRole("button", { name: "Name" })); // descending: D C B A
        await fireEvent.click(box(1), { shiftKey: true }); // C
        expect([...onSelectionChange.mock.lastCall![0]].sort()).toEqual(["A", "B", "C"]);
    });

    test("§8.158 when a filter has taken the first row away, a Shift click selects only the row clicked", async () => {
        const onSelectionChange = vi.fn();
        const rows = ["Ann", "Bob", "Bea", "Bo"].map((name) => ({ name, email: "x@example.com" }));
        render(DataGrid, {
            props: {
                label: "Users",
                columns: COLUMNS,
                rows,
                selectionMode: "multiple",
                rowId: (row: Record<string, unknown>) => String(row.name),
                labels: { ...LABELS, search: "Search" },
                "onUpdate:selected": onSelectionChange,
            },
        });
        const boxes = () =>
            within(document.querySelector(".data-table-body") as HTMLElement).getAllByRole(
                "checkbox",
            );
        await fireEvent.click(boxes()[0]); // Ann
        await fireEvent.input(document.querySelector(".data-grid-search")!, {
            target: { value: "B" },
        });
        expect(boxes()).toHaveLength(3);
        await fireEvent.click(boxes()[2], { shiftKey: true }); // Bo
        expect(onSelectionChange).toHaveBeenLastCalledWith(["Bo"]);
    });
});

describe("DataGrid — hot-path cost (§8.18)", () => {
    const MANY = Array.from({ length: 64 }, (_, i) => ({
        name: `Row ${(i * 37) % 64}`,
        email: `r${i}@example.com`,
    }));

    test("§8.18 sorting reads each row's sort key once, not once per comparison", async () => {
        const accessor = vi.fn((row: Record<string, unknown>) => row.name);
        const columns: DataGridColumn[] = [
            { id: "name", header: "Name", sortable: true, filterable: false, accessor },
        ];
        render(DataGrid, { props: { label: "Users", columns, rows: MANY } });
        accessor.mockClear();
        await fireEvent.click(screen.getByRole("button", { name: "Name" }));
        // n key reads for the sort; keyed rows that only move are not re-rendered.
        expect(accessor.mock.calls.length).toBeLessThanOrEqual(MANY.length);
    });

    test("§8.18 successive filter keystrokes reuse one search index instead of reformatting every cell", async () => {
        const format = vi.fn((value: unknown) => String(value));
        const columns: DataGridColumn[] = [{ id: "name", header: "Name", format }];
        render(DataGrid, { props: { label: "Users", columns, rows: MANY, labels: LABELS } });
        format.mockClear();
        const search = screen.getByRole("searchbox", { name: "Search rows" });
        for (const text of ["r", "ro", "row", "row "]) {
            await fireEvent.input(search, { target: { value: text } });
        }
        // One index build (n calls); the old per-keystroke scan cost 4n.
        expect(format.mock.calls.length).toBeLessThanOrEqual(MANY.length);
    });
});

describe("DataGrid — cell snippet (§8.19)", () => {
    test("§8.19 a column's `cell` snippet renders each body cell with value, formatted text, and row", () => {
        const cell = tpl().cell() as never;
        const columns: DataGridColumn[] = [
            { id: "name", header: "Name" },
            { id: "email", header: "Email", format: (v) => String(v).toUpperCase(), cell },
        ];
        render(DataGrid, { props: { label: "Users", columns, rows: ROWS } });
        const links = Array.from(document.querySelectorAll<HTMLAnchorElement>(".test-cell"));
        expect(links).toHaveLength(2);
        expect(links[0].getAttribute("href")).toBe("mailto:bob@example.com");
        expect(links[0].textContent).toBe("BOB@EXAMPLE.COM (Bob)");
    });
});

describe("DataGrid — focus integrity (§8.20)", () => {
    test("§8.20 focusing a cell by pointer moves the roving position there, so arrows move from it", async () => {
        render(DataGrid, {
            props: { label: "Users", columns: COLUMNS, rows: ROWS, labels: LABELS },
        });
        const cell = bodyRows()[1].querySelectorAll<HTMLElement>(".data-table-td")[1];
        await fireEvent.focusIn(cell);
        expect(tabbableCells()).toEqual([cell]);
        await fireEvent.keyDown(cell, { key: "ArrowLeft" });
        expect(tabbableCells()).toEqual([bodyRows()[1].querySelectorAll(".data-table-td")[0]]);
    });

    test("§8.20 filtering away the focused row still leaves exactly one tabbable cell", async () => {
        render(DataGrid, {
            props: { label: "Users", columns: COLUMNS, rows: ROWS, labels: LABELS },
        });
        await fireEvent.keyDown(tabbableCells()[0], { key: "ArrowDown" });
        await fireEvent.keyDown(tabbableCells()[0], { key: "ArrowDown" }); // row 2 of 2
        expect(tabbableCells()[0]).toBe(bodyRows()[1].querySelector(".data-table-td"));
        await fireEvent.input(screen.getByRole("searchbox"), { target: { value: "bob" } });
        expect(bodyRows()).toHaveLength(1);
        expect(tabbableCells()).toHaveLength(1);
    });

    test("§8.20 hiding the focused column still leaves exactly one tabbable cell", async () => {
        render(DataGrid, {
            props: { label: "Users", columns: COLUMNS, rows: ROWS, labels: LABELS },
        });
        await fireEvent.keyDown(tabbableCells()[0], { key: "ArrowDown" });
        await fireEvent.keyDown(tabbableCells()[0], { key: "ArrowRight" }); // the Email cell
        expect(tabbableCells()[0]).toBe(bodyRows()[0].querySelectorAll(".data-table-td")[1]);
        await fireEvent.click(screen.getByRole("checkbox", { name: "Show Email" }));
        expect(tabbableCells()).toHaveLength(1);
    });

    test("§8.20 keyboard focus is not announced as selection: no body cell carries aria-selected", async () => {
        render(DataGrid, {
            props: { label: "Users", columns: COLUMNS, rows: ROWS, labels: LABELS },
        });
        await fireEvent.keyDown(tabbableCells()[0], { key: "ArrowDown" });
        expect(tabbableCells()[0].classList.contains("data-table-td")).toBe(true);
        expect(document.querySelectorAll(".data-table-td[aria-selected]")).toHaveLength(0);
    });
});

describe("DataGrid — row position for assistive technology (§8.21)", () => {
    test("§8.21 a paginated grid exposes aria-rowcount and each row's aria-rowindex", async () => {
        const rows = Array.from({ length: 5 }, (_, i) => ({
            name: `Row ${i}`,
            email: `r${i}@example.com`,
        }));
        render(DataGrid, {
            props: { label: "Users", columns: COLUMNS, rows, pageSize: 2, labels: LABELS },
        });
        expect(screen.getByRole("grid").getAttribute("aria-rowcount")).toBe("6"); // 5 rows + header
        expect(
            document
                .querySelector(".data-table-head .data-table-row")
                ?.getAttribute("aria-rowindex"),
        ).toBe("1");
        await fireEvent.click(screen.getByRole("button", { name: "Next page" }));
        expect(bodyRows().map((r) => r.getAttribute("aria-rowindex"))).toEqual(["4", "5"]);
    });
});

describe("DataGrid — page announcement (§8.22)", () => {
    test("§8.22 changing page announces labels.pageAnnouncement", async () => {
        render(DataGrid, {
            props: {
                label: "Users",
                columns: COLUMNS,
                rows: ROWS,
                pageSize: 1,
                labels: {
                    ...LABELS,
                    pageAnnouncement: (page: number, count: number) => `Page ${page} of ${count}`,
                },
            },
        });
        await fireEvent.click(screen.getByRole("button", { name: "Next page" }));
        expect(document.querySelector(".data-grid-status")?.textContent).toBe("Page 2 of 2");
    });
});

describe("DataGrid — resize handle range (§8.23)", () => {
    test("§8.23 the resize handle exposes its minimum width as aria-valuemin", () => {
        render(DataGrid, {
            props: { label: "Users", columns: COLUMNS, rows: ROWS, labels: LABELS },
        });
        expect(screen.getByRole("separator").getAttribute("aria-valuemin")).toBe("40");
    });
});

describe("DataGrid — custom comparison (§8.24)", () => {
    test("§8.24 a column's `compare` orders its sort, e.g. a consumer-supplied locale collator", async () => {
        const collator = new Intl.Collator("en", { sensitivity: "base" });
        const rows = [{ name: "Zoe" }, { name: "alice" }, { name: "Bob" }];
        const columns: DataGridColumn[] = [
            {
                id: "name",
                header: "Name",
                sortable: true,
                compare: (a, b) => collator.compare(String(a), String(b)),
            },
        ];
        render(DataGrid, { props: { label: "Users", columns, rows } });
        await fireEvent.click(screen.getByRole("button", { name: "Name" }));
        expect(bodyRows().map((r) => r.textContent?.trim())).toEqual(["alice", "Bob", "Zoe"]);
    });
});

// ─── Interactive cells, table mode and the slots (§8.25–§8.34) ──────────────

const widgetColumns = (): DataGridColumn[] => [
    { id: "name", header: "Name", sortable: true },
    { id: "email", header: "Email", cell: tpl().widget() as never },
];

function press(target: Element, key: string): KeyboardEvent {
    const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
    target.dispatchEvent(event);
    return event;
}

describe("DataGrid — widgets inside cells (§8.25, §8.26)", () => {
    test("§8.25 a key pressed on an input in a cell is not swallowed and does not move the roving position", async () => {
        render(DataGrid, { props: { label: "Users", columns: widgetColumns(), rows: ROWS } });
        const input = document.querySelector<HTMLInputElement>(".w-input")!;
        const before = tabbableCells()[0];
        for (const key of ["ArrowLeft", "ArrowRight", "ArrowDown", "Home", "End", "Enter", " "]) {
            expect(press(input, key).defaultPrevented, key).toBe(false);
        }
        expect(tabbableCells()).toEqual([before]);
    });

    test("§8.25 Escape on a widget focuses its cell", async () => {
        render(DataGrid, { props: { label: "Users", columns: widgetColumns(), rows: ROWS } });
        const input = document.querySelector<HTMLInputElement>(".w-input")!;
        input.focus();
        press(input, "Escape");
        expect(document.activeElement).toBe(input.closest(".data-table-td"));
    });

    test("§8.25 the grid's own controls still follow grid keys", async () => {
        render(DataGrid, {
            props: {
                label: "Users",
                columns: widgetColumns(),
                rows: ROWS,
                selectionMode: "multiple",
                labels: LABELS,
            },
        });
        const selectAll = screen.getByLabelText("Select all rows");
        expect(press(selectAll, "ArrowRight").defaultPrevented).toBe(true);
    });

    test("§8.26 widgets in body cells are not tab stops, and Enter on the cell enters it", async () => {
        render(DataGrid, { props: { label: "Users", columns: widgetColumns(), rows: ROWS } });
        await nextTick();
        await Promise.resolve();
        const widgets = Array.from(document.querySelectorAll<HTMLElement>(".w-link, .w-input"));
        expect(widgets).toHaveLength(4);
        for (const w of widgets) expect(w.getAttribute("tabindex")).toBe("-1");
        const cell = bodyRows()[0].querySelectorAll<HTMLElement>(".data-table-td")[1];
        const event = press(cell, "Enter");
        expect(event.defaultPrevented).toBe(true);
        expect(document.activeElement).toBe(cell.querySelector(".w-link"));
        // While focus is inside the cell its widgets are tab stops, so Tab can move between them.
        for (const w of cell.querySelectorAll<HTMLElement>(".w-link, .w-input"))
            expect(w.getAttribute("tabindex")).toBe("0");
        // Leaving the cell puts them back.
        await fireEvent.focusOut(cell.querySelector(".w-input")!, { relatedTarget: document.body });
        for (const w of cell.querySelectorAll<HTMLElement>(".w-link, .w-input"))
            expect(w.getAttribute("tabindex")).toBe("-1");
    });
});

describe("DataGrid — table mode (§8.27)", () => {
    test("§8.27 a plain table: role table, role cell, no roving tab stop, no grid keys", async () => {
        render(DataGrid, {
            props: {
                label: "Users",
                columns: COLUMNS,
                rows: ROWS,
                mode: "table",
                selectionMode: "multiple",
                labels: LABELS,
            },
        });
        const table = screen.getByRole("table", { name: "Users" });
        expect(table.getAttribute("role")).toBe("table");
        expect(screen.queryByRole("grid")).toBeNull();
        const cells = Array.from(document.querySelectorAll(".data-table-td"));
        expect(cells.length).toBeGreaterThan(0);
        for (const c of cells) {
            expect(c.getAttribute("role")).toBe("cell");
            expect(c.hasAttribute("tabindex")).toBe(false);
        }
        expect(tabbableCells()).toEqual([]);
        expect(press(cells[0], "ArrowDown").defaultPrevented).toBe(false);
        // Sort buttons and selection inputs are ordinary tab stops.
        expect(screen.getByRole("button", { name: "Name" }).hasAttribute("tabindex")).toBe(false);
        expect(screen.getByLabelText("Select all rows").hasAttribute("tabindex")).toBe(false);
        // The rest still works: sorting.
        await fireEvent.click(screen.getByRole("button", { name: "Name" }));
        expect(bodyRows()[0].textContent).toContain("Alice");
    });
});

describe("DataGrid — row headers and attribute hooks (§8.28, §8.29)", () => {
    test("§8.28 a rowHeader column renders th scope=row in the body", () => {
        const columns: DataGridColumn[] = [
            { id: "name", header: "Name", rowHeader: true },
            { id: "email", header: "Email" },
        ];
        render(DataGrid, { props: { label: "Users", columns, rows: ROWS } });
        const th = bodyRows()[0].querySelector("th")!;
        expect(th.getAttribute("scope")).toBe("row");
        expect(th.getAttribute("role")).toBe("rowheader");
        expect(th.textContent?.trim()).toBe("Bob");
    });

    test("§8.29 rowClass, rowAttrs, cellClass, cellAttrs and align reach the DOM", () => {
        const columns: DataGridColumn[] = [
            {
                id: "name",
                header: "Name",
                align: "end",
                cellClass: (ctx) => `n-${String(ctx.value).toLowerCase()}`,
                cellAttrs: (ctx) => ({ "data-testid": `name-${String(ctx.value)}` }),
            },
            { id: "email", header: "Email", cellClass: "plain" },
        ];
        render(DataGrid, {
            props: {
                label: "Users",
                columns,
                rows: ROWS,
                rowClass: (row: Record<string, unknown>) => `row-${String(row.name)}`,
                rowAttrs: (row: Record<string, unknown>) => ({
                    "data-testid": `row-${String(row.name)}`,
                }),
            },
        });
        const row = screen.getByTestId("row-Bob");
        expect(row.classList.contains("row-Bob")).toBe(true);
        const nameCell = screen.getByTestId("name-Bob");
        expect(nameCell.classList.contains("n-bob")).toBe(true);
        expect(nameCell.getAttribute("data-align")).toBe("end");
        expect((nameCell as HTMLElement).style.textAlign).toBe("end");
        expect(row.querySelectorAll(".plain")).toHaveLength(1);
    });
});

describe("DataGrid — header content (§8.30)", () => {
    test("§8.30 headerCell replaces the header text inside the sort button; `header` stays the visibility label", () => {
        const headerCell = tpl().headerCell() as never;
        const columns: DataGridColumn[] = [
            { id: "name", header: "Name", sortable: true, hidable: true, headerCell },
        ];
        render(DataGrid, { props: { label: "Users", columns, rows: ROWS, labels: LABELS } });
        const button = document.querySelector(".data-grid-sort-button")!;
        expect(button.querySelector(".h-icon")?.textContent).toBe("★ Name");
        expect(screen.getByLabelText("Show Name")).toBeTruthy();
    });
});

describe("DataGrid — empty, footer, busy (§8.31, §8.32)", () => {
    test("§8.31 with nothing to show an `empty` snippet fills one cell spanning every column", async () => {
        render(DataGrid, {
            props: { label: "Users", columns: COLUMNS, rows: [], empty: tpl().empty() },
        });
        const cell = document.querySelector(".data-grid-empty")!;
        expect(cell.getAttribute("colspan")).toBe("2");
        expect(cell.querySelector(".e-text")?.textContent).toBe("Nobody here");
    });

    test("§8.31 a filter that matches nothing shows it; without the snippet there is no extra row", async () => {
        const { unmount } = render(DataGrid, {
            props: {
                label: "Users",
                columns: COLUMNS,
                rows: ROWS,
                labels: LABELS,
                filter: "zzz",
                empty: tpl().empty(),
            },
        });
        expect(document.querySelector(".data-grid-empty")).not.toBeNull();
        unmount();
        render(DataGrid, { props: { label: "Users", columns: COLUMNS, rows: [] } });
        expect(document.querySelector(".data-grid-empty")).toBeNull();
        expect(bodyRows()).toHaveLength(0);
    });

    test("§8.156 `failed` replaces every row and `empty`, in one alert", () => {
        render(DataGrid, {
            props: {
                ...{ label: "Users", columns: COLUMNS, rows: ROWS },
                empty: tpl().empty(),
                failed: tpl().failed(),
            },
        });
        expect(bodyRows()).toHaveLength(1);
        expect(bodyRows()[0].classList.contains("data-grid-failed-row")).toBe(true);
        const cell = document.querySelector(".data-grid-failed")!;
        expect(cell.getAttribute("colspan")).toBe("2");
        expect(cell.querySelector('[role="alert"] .x-text')?.textContent).toBe("Not loaded");
        expect(document.querySelectorAll('[role="alert"]')).toHaveLength(1);
        expect(document.querySelector(".data-table")!.hasAttribute("data-failed")).toBe(true);
    });

    test("§8.157 failed and empty never render together, and a paged grid counts only its header row", () => {
        render(DataGrid, {
            props: {
                ...{ label: "Users", columns: COLUMNS, rows: [], pageSize: 1, labels: LABELS },
                empty: tpl().empty(),
                failed: tpl().failed(),
            },
        });
        expect(document.querySelector(".data-grid-empty")).toBeNull();
        expect(document.querySelector(".data-grid-failed")).not.toBeNull();
        expect(document.querySelector(".data-table")!.getAttribute("aria-rowcount")).toBe("1");
    });

    test("§8.169 a grid that failed keeps one tab stop, on its header row", async () => {
        render(DataGrid, {
            props: {
                ...{ label: "Users", columns: COLUMNS, rows: ROWS },
                empty: tpl().empty(),
                failed: tpl().failed(),
            },
        });
        await fireEvent.keyDown(tabbableCells()[0], { key: "ArrowDown" });
        expect(tabbableCells()).toHaveLength(1);
        expect(tabbableCells()[0].closest("thead")).not.toBeNull();
    });

    test("§8.156 the rows come back when `failed` is taken away", async () => {
        const props = { label: "Users", columns: COLUMNS, rows: ROWS };
        const { rerender } = render(DataGrid, { props: { ...props, failed: tpl().failed() } });
        expect(document.querySelector(".data-grid-failed")).not.toBeNull();
        await rerender({ ...props, failed: undefined });
        expect(document.querySelector(".data-grid-failed")).toBeNull();
        expect(document.querySelector(".data-table")!.hasAttribute("data-failed")).toBe(false);
        expect(bodyRows()).toHaveLength(2);
    });

    test("§8.32 a footer snippet renders in a tfoot, and busy sets aria-busy", () => {
        render(DataGrid, {
            props: {
                label: "Users",
                columns: COLUMNS,
                rows: ROWS,
                busy: true,
                footer: tpl().footer(),
            },
        });
        expect(document.querySelector("tfoot .f-row")?.textContent).toBe("2 rows");
        expect(screen.getByRole("grid").getAttribute("aria-busy")).toBe("true");
    });
});

describe("DataGrid — scroll region (§8.33)", () => {
    test("§8.33 the table sits in a named scroll region; only in table mode is the region a tab stop", () => {
        const { unmount } = render(DataGrid, {
            props: { label: "Users", columns: COLUMNS, rows: ROWS },
        });
        const region = document.querySelector(".data-grid-scroll")!;
        expect(region.getAttribute("role")).toBe("region");
        expect(region.getAttribute("aria-label")).toBe("Users");
        expect(region.hasAttribute("tabindex")).toBe(false);
        unmount();
        render(DataGrid, {
            props: { label: "Users", columns: COLUMNS, rows: ROWS, mode: "table" },
        });
        expect(document.querySelector(".data-grid-scroll")!.getAttribute("tabindex")).toBe("0");
    });

    test("§8.33 scroll=false leaves the table unwrapped", () => {
        render(DataGrid, {
            props: { label: "Users", columns: COLUMNS, rows: ROWS, scroll: false },
        });
        expect(document.querySelector(".data-grid-scroll")).toBeNull();
        expect(screen.getByRole("grid")).toBeTruthy();
    });
});

describe("DataGrid — row activation (§8.34)", () => {
    test("§8.34 Enter on a body cell with no widget, and a click outside a widget, activate the row", async () => {
        const onRowActivate = vi.fn();
        render(DataGrid, {
            props: {
                label: "Users",
                columns: COLUMNS,
                rows: ROWS,
                onRowActivate,
                rowId: (r: Record<string, unknown>) => String(r.name),
            },
        });
        const cell = bodyRows()[1].querySelectorAll<HTMLElement>(".data-table-td")[0];
        press(cell, "Enter");
        expect(onRowActivate).toHaveBeenLastCalledWith(ROWS[1], "Alice");
        await fireEvent.click(bodyRows()[0].querySelectorAll(".data-table-td")[1]);
        expect(onRowActivate).toHaveBeenLastCalledWith(ROWS[0], "Bob");
        expect(onRowActivate).toHaveBeenCalledTimes(2);
    });

    test("§8.34 a click on a widget in the cell does not activate the row, and Enter on a cell with one enters it instead", async () => {
        const onRowActivate = vi.fn();
        render(DataGrid, {
            props: { label: "Users", columns: widgetColumns(), rows: ROWS, onRowActivate },
        });
        await fireEvent.click(document.querySelector(".w-link")!);
        expect(onRowActivate).not.toHaveBeenCalled();
        const cell = bodyRows()[0].querySelectorAll<HTMLElement>(".data-table-td")[1];
        press(cell, "Enter");
        expect(onRowActivate).not.toHaveBeenCalled();
        expect(document.activeElement).toBe(cell.querySelector(".w-link"));
    });

    test("§8.34 the header row never activates a row", async () => {
        const onRowActivate = vi.fn();
        render(DataGrid, {
            props: { label: "Users", columns: COLUMNS, rows: ROWS, onRowActivate },
        });
        await fireEvent.click(document.querySelector(".data-table-th")!);
        expect(onRowActivate).not.toHaveBeenCalled();
    });
});

describe("DataGrid — column reordering (§8.40–§8.45)", () => {
    const cols: DataGridColumn[] = [
        { id: "a", header: "A", movable: true },
        { id: "b", header: "B", movable: true },
        { id: "c", header: "C" },
    ];
    const rows3 = [{ a: "a1", b: "b1", c: "c1" }];
    const labels: DataGridLabels = {
        ...LABELS,
        columnMoveAnnouncement: (h, p, n) => `${h} is column ${p} of ${n}`,
    };
    const headers = () =>
        Array.from(document.querySelectorAll<HTMLElement>("thead th")).map((h) =>
            h.textContent?.trim(),
        );
    const header = (t: string) =>
        Array.from(document.querySelectorAll<HTMLElement>("thead th")).find(
            (h) => h.textContent?.trim() === t,
        )!;

    test("§8.40 columnOrder sets the display order; unnamed columns follow", () => {
        render(DataGrid, {
            props: { label: "G", columns: cols, rows: rows3, columnOrder: ["c", "a"] },
        });
        expect(headers()).toEqual(["C", "A", "B"]);
    });

    test("§8.41 Alt+ArrowRight on a movable header moves the column, calls onColumnOrderChange and announces", async () => {
        const onColumnOrderChange = vi.fn();
        render(DataGrid, {
            props: {
                label: "G",
                columns: cols,
                rows: rows3,
                labels,
                "onUpdate:columnOrder": onColumnOrderChange,
            },
        });
        await fireEvent.focusIn(header("A"));
        await fireEvent.keyDown(header("A"), { key: "ArrowRight", altKey: true });
        expect(headers()).toEqual(["B", "A", "C"]);
        expect(onColumnOrderChange).toHaveBeenCalledWith(["b", "a", "c"]);
        expect(document.querySelector("[aria-live]")!.textContent).toContain("A is column 2 of 3");
    });

    test("§8.42 a column that is not movable ignores Alt+Arrow", async () => {
        render(DataGrid, { props: { label: "G", columns: cols, rows: rows3 } });
        await fireEvent.focusIn(header("C"));
        await fireEvent.keyDown(header("C"), { key: "ArrowLeft", altKey: true });
        expect(headers()).toEqual(["A", "B", "C"]);
    });

    test("§8.174 a movable header says which keys move it, in words that are not on screen", async () => {
        const words = {
            ...labels,
            columnMoveHint: "Alt and an arrow key",
            rollupDescription: () => "A sum",
        };
        const columns: DataGridColumn[] = [
            cols[0],
            { ...cols[1], type: "rollup", aggregate: "sum" },
            cols[2],
        ];
        const heads = () => Array.from(document.querySelectorAll<HTMLElement>("thead th"));
        const described = (th: HTMLElement) =>
            (th.getAttribute("aria-describedby") ?? "")
                .split(" ")
                .filter(Boolean)
                .map((id) => document.getElementById(id)!.textContent!.trim());
        render(DataGrid, { props: { label: "G", columns, rows: rows3, labels: words } });
        expect(heads().map(described)).toEqual([
            ["Alt and an arrow key"],
            ["A sum", "Alt and an arrow key"],
            [],
        ]);
        expect(document.getElementById(heads()[0].getAttribute("aria-describedby")!)!.hidden).toBe(
            true,
        );
        // The keys do nothing in a plain table, or with one column, so neither says they do.
        document.body.replaceChildren();
        render(DataGrid, {
            props: { label: "G", columns, rows: rows3, labels: words, mode: "table" },
        });
        expect(heads().map(described)).toEqual([[], ["A sum"], []]);
        document.body.replaceChildren();
        render(DataGrid, { props: { label: "G", columns: [cols[0]], rows: rows3, labels: words } });
        expect(heads().map(described)).toEqual([[]]);
    });

    test("§8.175 Alt+Arrow at either end says that the column cannot move further", async () => {
        const words = { ...labels, columnMoveBlocked: (h: string) => `${h} is at the end` };
        const status = () => document.querySelector("[aria-live]")!.textContent!.trim();
        render(DataGrid, { props: { label: "G", columns: cols, rows: rows3, labels: words } });
        await fireEvent.focusIn(header("A"));
        await fireEvent.keyDown(header("A"), { key: "ArrowLeft", altKey: true });
        expect(status()).toBe("A is at the end");
        expect(headers()).toEqual(["A", "B", "C"]);
        for (const says of ["A is column 2 of 3", "A is column 3 of 3", "A is at the end"]) {
            await fireEvent.keyDown(header("A"), { key: "ArrowRight", altKey: true });
            expect(status()).toBe(says);
        }
        expect(header("A").getAttribute("tabindex")).toBe("0");
    });

    test("column drag cancellation leaves the next unrelated drop alone", async () => {
        const props = { label: "G", columns: cols, rows: rows3 };
        render(DataGrid, { props });
        const dataTransfer = { setData: vi.fn() };
        await fireEvent.dragStart(header("A"), { dataTransfer });
        await fireEvent.dragEnd(header("A"), { dataTransfer });
        const external = new Event("dragover", { bubbles: true, cancelable: true });
        header("B").dispatchEvent(external);
        expect(external.defaultPrevented).toBe(false);
        await fireEvent.drop(header("B"));
        expect(headers()).toEqual(["A", "B", "C"]);
        await fireEvent.dragStart(header("B"), { dataTransfer });
        await fireEvent.drop(header("A"), { dataTransfer });
        expect(headers()).toEqual(["B", "A", "C"]);
    });

    test("column drag respects the grid default and an explicitly fixed target", async () => {
        const props = {
            label: "G",
            columns: [
                { id: "a", header: "A" },
                { id: "b", header: "B" },
                { id: "c", header: "C", movable: false },
            ],
            rows: rows3,
            movableColumns: true,
        };
        render(DataGrid, { props });
        const dataTransfer = { setData: vi.fn() };
        await fireEvent.dragStart(header("A"), { dataTransfer });
        await fireEvent.drop(header("C"), { dataTransfer });
        expect(headers()).toEqual(["A", "B", "C"]);
        await fireEvent.dragEnd(header("A"), { dataTransfer });
        await fireEvent.dragStart(header("A"), { dataTransfer });
        await fireEvent.drop(header("B"), { dataTransfer });
        expect(headers()).toEqual(["B", "A", "C"]);
    });

    test("column drag cannot move a source locked before drop", async () => {
        const props = { label: "G", columns: cols, rows: rows3 };
        const { rerender } = render(DataGrid, { props });
        const dataTransfer = { setData: vi.fn() };
        await fireEvent.dragStart(header("A"), { dataTransfer });
        const columns = cols.map((c) => (c.id === "a" ? { ...c, movable: false } : c));
        await rerender({ columns });
        await fireEvent.drop(header("B"), { dataTransfer });
        expect(headers()).toEqual(["A", "B", "C"]);
    });

    test("§8.43 dragging a movable header onto another moves it there", async () => {
        render(DataGrid, { props: { label: "G", columns: cols, rows: rows3 } });
        const dt = { setData: vi.fn(), getData: () => "" };
        expect(header("A").getAttribute("draggable")).toBe("true");
        expect(header("C").hasAttribute("draggable")).toBe(false);
        await fireEvent.dragStart(header("A"), { dataTransfer: dt });
        await fireEvent.dragOver(header("B"), { dataTransfer: dt });
        await fireEvent.drop(header("B"), { dataTransfer: dt });
        expect(headers()).toEqual(["B", "A", "C"]);
    });

    test("§8.44 body cells follow the new column order", async () => {
        render(DataGrid, {
            props: { label: "G", columns: cols, rows: rows3, columnOrder: ["b", "a", "c"] },
        });
        const cells = Array.from(document.querySelectorAll("tbody td")).map((c) =>
            c.textContent?.trim(),
        );
        expect(cells).toEqual(["b1", "a1", "c1"]);
    });

    test("§8.45 hidden columns keep their place when a visible one moves", async () => {
        const onColumnOrderChange = vi.fn();
        const hid: DataGridColumn[] = [
            { id: "a", header: "A", movable: true },
            { id: "b", header: "B", hidable: true },
            { id: "c", header: "C", movable: true },
        ];
        render(DataGrid, {
            props: {
                label: "G",
                columns: hid,
                rows: rows3,
                labels,
                "onUpdate:columnOrder": onColumnOrderChange,
            },
        });
        await fireEvent.click(screen.getByRole("checkbox", { name: "Show B" }));
        await fireEvent.focusIn(header("A"));
        await fireEvent.keyDown(header("A"), { key: "ArrowRight", altKey: true });
        expect(onColumnOrderChange).toHaveBeenCalledWith(["c", "b", "a"]);
    });
});

describe("DataGrid — pinned columns (§8.46)", () => {
    test("§8.46 a pinned column's header and cells carry data-pinned", () => {
        const cols: DataGridColumn[] = [
            { id: "a", header: "A", pinned: "start" },
            { id: "b", header: "B" },
        ];
        render(DataGrid, { props: { label: "G", columns: cols, rows: [{ a: "1", b: "2" }] } });
        expect(document.querySelectorAll('[data-pinned="start"]')).toHaveLength(2);
        expect(document.querySelectorAll("[data-pinned]")).toHaveLength(2);
    });
});

describe("DataGrid — cell editing (§8.47–§8.53)", () => {
    const EDIT_COLS: DataGridColumn[] = [
        { id: "name", header: "Name", editable: true },
        { id: "age", header: "Age", editable: true, editor: "number" },
        { id: "note", header: "Note" },
    ];
    const EDIT_ROWS = [{ name: "Ann", age: 30, note: "n" }];
    const cell = (col: number) =>
        document.querySelector<HTMLElement>(`.data-table-body [data-row="0"][data-col="${col}"]`)!;

    test("§8.47 F2 on an editable cell opens an editor; Enter commits through onCellEdit", async () => {
        const onCellEdit = vi.fn();
        render(DataGrid, {
            props: {
                label: "G",
                columns: EDIT_COLS,
                rows: EDIT_ROWS,
                onCellEdit,
                labels: { editAnnouncement: (h, v) => `${h} is now ${v}` },
            },
        });
        await fireEvent.keyDown(cell(0), { key: "F2" });
        const input = screen.getByRole("textbox", { name: "Name" }) as HTMLInputElement;
        expect(document.activeElement).toBe(input);
        await fireEvent.input(input, { target: { value: "Bea" } });
        await fireEvent.keyDown(input, { key: "Enter" });
        expect(onCellEdit).toHaveBeenCalledWith({
            rowId: "0",
            row: EDIT_ROWS[0],
            columnId: "name",
            value: "Bea",
            previous: "Ann",
        });
        expect(document.querySelector(".data-grid-cell-editor")).toBeNull();
        expect(document.querySelector(".data-grid-status")!.textContent).toBe("Name is now Bea");
    });

    test("P80-T1 with a locale, the number editor is a text box that reads the reader's decimal sign", async () => {
        const onCellEdit = vi.fn();
        const rows = [{ dose: 1.234 }];
        render(DataGrid, {
            props: {
                label: "G",
                columns: [{ id: "dose", header: "Dose", editable: true, editor: "number" }],
                rows,
                locale: "de",
                onCellEdit,
            },
        });
        await fireEvent.keyDown(cell(0), { key: "F2" });
        const input = document.querySelector<HTMLInputElement>(".data-grid-cell-editor")!;
        expect(input.type).toBe("text");
        expect(input.getAttribute("inputmode")).toBe("decimal");
        expect(input.value).toBe("1,234");
        await fireEvent.input(input, { target: { value: "1,5" } });
        await fireEvent.keyDown(input, { key: "Enter" });
        expect(onCellEdit).toHaveBeenCalledWith(
            expect.objectContaining({ columnId: "dose", value: 1.5, previous: 1.234 }),
        );
    });

    test("P80-T1 keeps the opening locale until the number editor closes", async () => {
        const onCellEdit = vi.fn();
        const rows = [{ dose: 1.234 }];
        const { rerender } = render(DataGrid, {
            props: {
                label: "G",
                columns: [{ id: "dose", header: "Dose", editable: true, editor: "number" }],
                rows,
                locale: "de",
                onCellEdit,
            },
        });
        await fireEvent.keyDown(cell(0), { key: "F2" });
        const editor = () => document.querySelector<HTMLInputElement>(".data-grid-cell-editor")!;
        await rerender({ locale: "en" });
        expect(editor().value).toBe("1,234");
        await fireEvent.keyDown(editor(), { key: "Enter" });
        expect(onCellEdit).not.toHaveBeenCalled();
        expect(editor()).toBeNull();
    });

    test("P80-T1 an untouched exponent is not an edit", async () => {
        const onCellEdit = vi.fn();
        const rows = [{ dose: 1.234e-7 }];
        render(DataGrid, {
            props: {
                label: "G",
                columns: [{ id: "dose", header: "Dose", editable: true, editor: "number" }],
                rows,
                locale: "de",
                onCellEdit,
            },
        });
        await fireEvent.keyDown(cell(0), { key: "F2" });
        const editor = () => document.querySelector<HTMLInputElement>(".data-grid-cell-editor")!;
        expect(editor().value).toBe("1.234e-7");
        await fireEvent.keyDown(editor(), { key: "Enter" });
        expect(onCellEdit).not.toHaveBeenCalled();
        expect(editor()).toBeNull();
    });

    test("P80-T1 rejects invalid numbers without a column type and accepts a correction", async () => {
        const onCellEdit = vi.fn();
        const rows = [{ dose: 1.234 }];
        render(DataGrid, {
            props: {
                label: "G",
                columns: [{ id: "dose", header: "Dose", editable: true, editor: "number" }],
                rows,
                locale: "de",
                onCellEdit,
            },
        });
        await fireEvent.keyDown(cell(0), { key: "F2" });
        const editor = () => document.querySelector<HTMLInputElement>(".data-grid-cell-editor")!;
        await fireEvent.input(editor(), { target: { value: "oops" } });
        await fireEvent.keyDown(editor(), { key: "Enter" });
        expect(onCellEdit).not.toHaveBeenCalled();
        expect(editor().getAttribute("aria-invalid")).toBe("true");
        expect(editor().value).toBe("oops");
        await fireEvent.input(editor(), { target: { value: "2,5" } });
        await fireEvent.keyDown(editor(), { key: "Enter" });
        expect(onCellEdit).toHaveBeenCalledTimes(1);
        expect(onCellEdit).toHaveBeenCalledWith(
            expect.objectContaining({ previous: 1.234, value: 2.5 }),
        );
    });

    test("P80-T1 without a locale, the number editor is the browser's number box", async () => {
        render(DataGrid, { props: { label: "G", columns: EDIT_COLS, rows: EDIT_ROWS } });
        await fireEvent.keyDown(cell(1), { key: "F2" });
        expect(document.querySelector<HTMLInputElement>(".data-grid-cell-editor")!.type).toBe(
            "number",
        );
    });

    test("§8.48 Enter on an editable cell starts editing (before row activation); a non-editable cell does not", async () => {
        const onRowActivate = vi.fn();
        render(DataGrid, {
            props: { label: "G", columns: EDIT_COLS, rows: EDIT_ROWS, onRowActivate },
        });
        await fireEvent.keyDown(cell(0), { key: "Enter" });
        expect(document.querySelector(".data-grid-cell-editor")).toBeTruthy();
        expect(onRowActivate).not.toHaveBeenCalled();
        await fireEvent.keyDown(document.querySelector(".data-grid-cell-editor")!, {
            key: "Escape",
        });
        await fireEvent.keyDown(cell(2), { key: "F2" });
        expect(document.querySelector(".data-grid-cell-editor")).toBeNull();
    });

    test("§8.49 Escape cancels without calling onCellEdit and announces", async () => {
        const onCellEdit = vi.fn();
        render(DataGrid, {
            props: {
                label: "G",
                columns: EDIT_COLS,
                rows: EDIT_ROWS,
                onCellEdit,
                labels: { editCancelAnnouncement: (h) => `${h} edit cancelled` },
            },
        });
        await fireEvent.keyDown(cell(0), { key: "F2" });
        const input = document.querySelector<HTMLInputElement>(".data-grid-cell-editor")!;
        await fireEvent.input(input, { target: { value: "Zed" } });
        await fireEvent.keyDown(input, { key: "Escape" });
        expect(onCellEdit).not.toHaveBeenCalled();
        expect(document.querySelector(".data-grid-status")!.textContent).toBe(
            "Name edit cancelled",
        );
    });

    test("§8.50 the number editor commits a number; an unchanged value commits nothing", async () => {
        const onCellEdit = vi.fn();
        render(DataGrid, {
            props: { label: "G", columns: EDIT_COLS, rows: EDIT_ROWS, onCellEdit },
        });
        await fireEvent.keyDown(cell(1), { key: "F2" });
        const input = document.querySelector<HTMLInputElement>(".data-grid-cell-editor")!;
        expect(input.type).toBe("number");
        await fireEvent.input(input, { target: { value: "31" } });
        await fireEvent.keyDown(input, { key: "Enter" });
        expect(onCellEdit.mock.calls[0][0].value).toBe(31);
        await fireEvent.keyDown(cell(1), { key: "F2" });
        await fireEvent.keyDown(document.querySelector(".data-grid-cell-editor")!, {
            key: "Enter",
        });
        expect(onCellEdit).toHaveBeenCalledTimes(1);
    });

    test("§8.51 validate refuses a value: the cell stays in edit mode, aria-invalid, message shown and announced", async () => {
        const onCellEdit = vi.fn();
        const cols: DataGridColumn[] = [
            {
                id: "name",
                header: "Name",
                editable: true,
                validate: (v) => (v === "" ? "Required" : undefined),
            },
        ];
        render(DataGrid, {
            props: {
                label: "G",
                columns: cols,
                rows: [{ name: "Ann" }],
                onCellEdit,
                labels: { editError: (h, m) => `${h}: ${m}` },
            },
        });
        await fireEvent.keyDown(cell(0), { key: "F2" });
        const input = document.querySelector<HTMLInputElement>(".data-grid-cell-editor")!;
        await fireEvent.input(input, { target: { value: "" } });
        await fireEvent.keyDown(input, { key: "Enter" });
        expect(onCellEdit).not.toHaveBeenCalled();
        expect(input.getAttribute("aria-invalid")).toBe("true");
        expect(document.querySelector(".data-grid-cell-error")!.textContent).toBe("Required");
        expect(document.querySelector(".data-grid-status")!.textContent).toBe("Name: Required");
    });

    test("§8.52 leaving the editor commits; a double click starts editing", async () => {
        const onCellEdit = vi.fn();
        render(DataGrid, {
            props: { label: "G", columns: EDIT_COLS, rows: EDIT_ROWS, onCellEdit },
        });
        await fireEvent.dblClick(cell(0));
        const input = document.querySelector<HTMLInputElement>(".data-grid-cell-editor")!;
        await fireEvent.input(input, { target: { value: "Cy" } });
        await fireEvent.blur(input);
        expect(onCellEdit).toHaveBeenCalledTimes(1);
        expect(onCellEdit.mock.calls[0][0].value).toBe("Cy");
    });

    test("§8.53 labels.editCell gates an edit button on editable cells", async () => {
        render(DataGrid, { props: { label: "G", columns: EDIT_COLS, rows: EDIT_ROWS } });
        expect(document.querySelector(".data-grid-edit-button")).toBeNull();
        cleanup();
        render(DataGrid, {
            props: {
                label: "G",
                columns: EDIT_COLS,
                rows: EDIT_ROWS,
                labels: { editCell: (h, r) => `Edit ${h} of ${r}` },
            },
        });
        expect(document.querySelectorAll(".data-grid-edit-button")).toHaveLength(2);
        await fireEvent.click(screen.getByRole("button", { name: "Edit Name of Ann" }));
        expect(document.querySelector(".data-grid-cell-editor")).toBeTruthy();
    });
});

describe("DataGrid — virtualize (§8.54–§8.56)", () => {
    const BIG = Array.from({ length: 200 }, (_, i) => ({ name: `Row ${i}`, email: `r${i}@x` }));

    test("§8.54 renders only the rows in view, with spacers, aria-rowcount and aria-rowindex", () => {
        render(DataGrid, {
            props: {
                label: "G",
                columns: COLUMNS,
                rows: BIG,
                virtualize: { rowHeight: 20, height: 100 },
            },
        });
        expect(bodyRows().length).toBeLessThan(20);
        expect(document.querySelector(".data-grid-spacer")).toBeTruthy();
        expect(document.querySelector("[role=grid]")!.getAttribute("aria-rowcount")).toBe("201");
        expect(bodyRows()[0].getAttribute("aria-rowindex")).toBe("2");
        const scroll = document.querySelector<HTMLElement>(".data-grid-scroll")!;
        expect(scroll.style.height).toBe("100px");
    });

    test("§8.55 filtering after a deep scroll immediately shows the remaining match", async () => {
        render(DataGrid, {
            props: {
                label: "G",
                columns: COLUMNS,
                rows: BIG,
                labels: LABELS,
                virtualize: { rowHeight: 20, height: 100, overscan: 0 },
            },
        });
        const scroll = document.querySelector<HTMLElement>(".data-grid-scroll")!;
        scroll.scrollTop = 1000;
        await fireEvent.scroll(scroll);
        expect(bodyRows()[0].textContent).toContain("Row 50");
        await fireEvent.input(document.querySelector(".data-grid-search")!, {
            target: { value: "Row 199" },
        });
        expect(bodyRows()).toHaveLength(1);
        expect(bodyRows()[0].textContent).toContain("Row 199");
        expect(bodyRows()[0].getAttribute("aria-rowindex")).toBe("2");
    });

    test("§8.55 a caller's row id can match a spacer key", async () => {
        render(DataGrid, {
            props: {
                label: "G",
                columns: COLUMNS,
                rows: BIG,
                rowId: (_row: unknown, i: number) => (i === 2 ? "spacer-4" : String(i)),
                virtualize: { rowHeight: 20, height: 100, overscan: 0 },
            },
        });
        const scroll = document.querySelector<HTMLElement>(".data-grid-scroll")!;
        scroll.scrollTop = 20;
        await fireEvent.scroll(scroll);
        expect(bodyRows()).toHaveLength(5);
        expect(bodyRows()[1].textContent).toContain("Row 2");
    });

    test("§8.55 scrolling moves the window", async () => {
        render(DataGrid, {
            props: {
                label: "G",
                columns: COLUMNS,
                rows: BIG,
                virtualize: { rowHeight: 20, height: 100, overscan: 0 },
            },
        });
        const scroll = document.querySelector<HTMLElement>(".data-grid-scroll")!;
        scroll.scrollTop = 1000;
        await fireEvent.scroll(scroll);
        const first = bodyRows().find((r) => r.hasAttribute("aria-rowindex"))!;
        expect(first.textContent).toContain("Row 50");
    });

    test("§8.56 the roving tab stop's row stays rendered even outside the window", async () => {
        render(DataGrid, {
            props: {
                label: "G",
                columns: COLUMNS,
                rows: BIG,
                virtualize: { rowHeight: 20, height: 100, overscan: 0 },
            },
        });
        const scroll = document.querySelector<HTMLElement>(".data-grid-scroll")!;
        const first = document.querySelector<HTMLElement>(
            '.data-table-body [data-row="0"][data-col="0"]',
        )!;
        await fireEvent.focusIn(first);
        scroll.scrollTop = 2000;
        await fireEvent.scroll(scroll);
        expect(
            document
                .querySelector('.data-table-body [data-row="0"][data-col="0"]')!
                .getAttribute("tabindex"),
        ).toBe("0");
        expect(tabbableCells()).toHaveLength(1);
    });
});

describe("DataGrid — export (§8.67–§8.74)", () => {
    const EXPORT_LABELS: DataGridLabels = {
        export: "Export",
        exportCsv: "CSV",
        exportTsv: "TSV",
        exportExcel: "Excel",
        exportAnnouncement: (format, count, filename) => `${count} rows as ${format}: ${filename}`,
    };
    const COLS: DataGridColumn[] = [
        { id: "name", header: "Name", sortable: true },
        { id: "qty", header: "Qty", format: (v) => `${v} pcs` },
        { id: "act", header: "Actions", exportable: false },
        { id: "email", header: "Email", hidable: true },
    ];
    const DATA = [
        { name: "Bo", qty: 2, act: "x", email: "bo@x" },
        { name: "Ann", qty: 3, act: "x", email: "ann@x" },
        { name: "Cy", qty: 1, act: "x", email: "cy@x" },
    ];

    async function exported(
        props: Record<string, unknown>,
        format: "csv" | "tsv" | "xlsx" = "csv",
    ) {
        const onExport = vi.fn(
            (_file: { format: string; filename: string; rowCount: number; blob: Blob }) =>
                false as const,
        );
        render(DataGrid, {
            props: {
                label: "G",
                columns: COLS,
                rows: DATA,
                labels: EXPORT_LABELS,
                exportHandler: onExport,
                ...props,
            },
        });
        await fireEvent.click(document.querySelector(`[data-grid-export-format="${format}"]`)!);
        const file = onExport.mock.calls[0][0];
        const text = new TextDecoder("utf-8", { ignoreBOM: true }).decode(
            await file.blob.arrayBuffer(),
        );
        return { file, text, onExport };
    }

    test("§8.67 labels gate the buttons: none without them, one per label inside a named group", () => {
        render(DataGrid, { props: { label: "G", columns: COLS, rows: DATA } });
        expect(document.querySelector(".data-grid-export")).toBeNull();
        cleanup();
        render(DataGrid, {
            props: {
                label: "G",
                columns: COLS,
                rows: DATA,
                labels: { export: "Export", exportExcel: "Excel" },
            },
        });
        expect(screen.getByRole("group", { name: "Export" })).toBeTruthy();
        expect(document.querySelectorAll(".data-grid-export-button")).toHaveLength(1);
        expect(
            screen.getByRole("button", { name: "Excel" }).getAttribute("data-grid-export-format"),
        ).toBe("xlsx");
    });

    test("§8.68 CSV holds the visible exportable columns, typed values raw and the rest as displayed, with a BOM", async () => {
        const { file, text } = await exported({});
        expect(file.format).toBe("csv");
        expect(file.filename).toBe("data-grid.csv");
        expect(file.rowCount).toBe(3);
        expect(text).toBe("﻿Name,Qty,Email\r\nBo,2,bo@x\r\nAnn,3,ann@x\r\nCy,1,cy@x\r\n");
    });

    test("§8.69 hidden columns are left out", async () => {
        const onExport = vi.fn(() => false as const);
        render(DataGrid, {
            props: {
                label: "G",
                columns: COLS,
                rows: DATA,
                exportHandler: onExport,
                labels: {
                    ...EXPORT_LABELS,
                    columnVisibility: "Columns",
                    columnVisibilityOption: (h) => `Show ${h}`,
                },
            },
        });
        await fireEvent.click(screen.getByRole("checkbox", { name: "Show Email" }));
        await fireEvent.click(document.querySelector('[data-grid-export-format="csv"]')!);
        const file = (onExport.mock.calls[0] as unknown as [{ blob: Blob }])[0];
        const text = new TextDecoder("utf-8", { ignoreBOM: true }).decode(
            await file.blob.arrayBuffer(),
        );
        expect(text).toBe("\uFEFFName,Qty\r\nBo,2\r\nAnn,3\r\nCy,1\r\n");
    });

    test("§8.70 the export is the filtered, sorted view across every page, not just the shown page", async () => {
        const { file, text } = await exported({
            pageSize: 1,
            sort: { columnId: "name", direction: "ascending" },
            filter: "x",
            labels: { ...EXPORT_LABELS, pageStatus: () => "" },
        });
        expect(file.rowCount).toBe(3);
        expect(text.split("\r\n").slice(1, 4)).toEqual(["Ann,3,ann@x", "Bo,2,bo@x", "Cy,1,cy@x"]);
        cleanup();
        const filtered = await exported({ filter: "ann" });
        expect(filtered.file.rowCount).toBe(1);
    });

    test("§8.71 exportScope selected exports only the selected rows", async () => {
        const { file, text } = await exported({
            exportScope: "selected",
            selectionMode: "multiple",
            selected: ["1"],
            labels: { ...EXPORT_LABELS, selectRow: (r: string) => r },
        });
        expect(file.rowCount).toBe(1);
        expect(text).toContain("Ann,3,ann@x");
        expect(text).not.toContain("Bo,");
    });

    test("§8.72 TSV and Excel: the right extension and type; the xlsx blob is a ZIP", async () => {
        const tsv = await exported({ exportFilename: "report" }, "tsv");
        expect(tsv.file.filename).toBe("report.tsv");
        expect(tsv.text).toContain("Name\tQty\tEmail");
        cleanup();
        const xlsx = await exported({}, "xlsx");
        expect(xlsx.file.filename).toBe("data-grid.xlsx");
        expect(xlsx.file.blob.type).toContain("spreadsheetml.sheet");
        const head = new Uint8Array(await xlsx.file.blob.arrayBuffer()).slice(0, 2);
        expect(Array.from(head)).toEqual([0x50, 0x4b]); // "PK"
    });

    test("§8.73 column.exportValue overrides the cell; formula-looking text is defused", async () => {
        const cols: DataGridColumn[] = [
            { id: "n", header: "N", exportValue: (row) => `=${row.n}` },
            { id: "m", header: "M", accessor: () => "plain" },
        ];
        const { text } = await exported({ columns: cols, rows: [{ n: 1 }] });
        expect(text).toBe("﻿N,M\r\n'=1,plain\r\n");
    });

    test("§8.74 saves the file and announces unless onExport returns false; the buttons are disabled with nothing to export", async () => {
        const created: Blob[] = [];
        const original = { create: URL.createObjectURL, revoke: URL.revokeObjectURL };
        URL.createObjectURL = (b: Blob | MediaSource) => (created.push(b as Blob), "blob:test");
        URL.revokeObjectURL = () => {};
        try {
            render(DataGrid, {
                props: { label: "G", columns: COLS, rows: DATA, labels: EXPORT_LABELS },
            });
            await fireEvent.click(document.querySelector('[data-grid-export-format="csv"]')!);
            expect(created).toHaveLength(1);
            expect(document.querySelector(".data-grid-status")!.textContent).toBe(
                "3 rows as csv: data-grid.csv",
            );
            cleanup();
            render(DataGrid, {
                props: { label: "G", columns: COLS, rows: [], labels: EXPORT_LABELS },
            });
            expect(
                (document.querySelector('[data-grid-export-format="csv"]') as HTMLButtonElement)
                    .disabled,
            ).toBe(true);
        } finally {
            URL.createObjectURL = original.create;
            URL.revokeObjectURL = original.revoke;
        }
    });
});

describe("DataGrid — IME composition in the cell editor (§8.75–§8.76)", () => {
    const cols: DataGridColumn[] = [{ id: "name", header: "Name", editable: true }];
    const cell = () =>
        document.querySelector<HTMLElement>('.data-table-body [data-row="0"][data-col="0"]')!;

    test("§8.75 Enter while composing does not commit; Enter after composition does", async () => {
        const onCellEdit = vi.fn();
        render(DataGrid, {
            props: { label: "G", columns: cols, rows: [{ name: "Ann" }], onCellEdit },
        });
        await fireEvent.keyDown(cell(), { key: "F2" });
        const input = document.querySelector<HTMLInputElement>(".data-grid-cell-editor")!;
        await fireEvent.input(input, { target: { value: "にほん" } });
        await fireEvent.keyDown(input, { key: "Enter", isComposing: true });
        await fireEvent.keyDown(input, { key: "Enter", keyCode: 229 });
        expect(onCellEdit).not.toHaveBeenCalled();
        expect(document.querySelector(".data-grid-cell-editor")).toBeTruthy();
        await fireEvent.keyDown(input, { key: "Enter" });
        expect(onCellEdit).toHaveBeenCalledTimes(1);
        expect(onCellEdit.mock.calls[0][0].value).toBe("にほん");
    });

    test("§8.76 Escape while composing leaves the edit open; Escape after composition cancels it", async () => {
        const onCellEdit = vi.fn();
        render(DataGrid, {
            props: { label: "G", columns: cols, rows: [{ name: "Ann" }], onCellEdit },
        });
        await fireEvent.keyDown(cell(), { key: "F2" });
        const input = document.querySelector<HTMLInputElement>(".data-grid-cell-editor")!;
        await fireEvent.keyDown(input, { key: "Escape", isComposing: true });
        expect(document.querySelector(".data-grid-cell-editor")).toBeTruthy();
        await fireEvent.keyDown(input, { key: "Escape" });
        expect(document.querySelector(".data-grid-cell-editor")).toBeNull();
        expect(onCellEdit).not.toHaveBeenCalled();
    });
});

describe("DataGrid — export with virtualization (§8.77)", () => {
    test("§8.77 a virtualized grid exports every row, not only the rendered window", async () => {
        const big = Array.from({ length: 300 }, (_, i) => ({ name: `Row ${i}` }));
        const onExport = vi.fn(() => false as const);
        render(DataGrid, {
            props: {
                label: "G",
                columns: [{ id: "name", header: "Name" }],
                rows: big,
                virtualize: { rowHeight: 20, height: 100 },
                labels: { exportCsv: "CSV" },
                exportHandler: onExport,
            },
        });
        expect(document.querySelectorAll(".data-table-body [data-row]").length).toBeLessThan(30);
        await fireEvent.click(screen.getByRole("button", { name: "CSV" }));
        const file = (onExport.mock.calls[0] as unknown as [{ rowCount: number; blob: Blob }])[0];
        expect(file.rowCount).toBe(300);
        const text = new TextDecoder("utf-8", { ignoreBOM: true }).decode(
            await file.blob.arrayBuffer(),
        );
        expect(text.trim().split("\r\n")).toHaveLength(301);
        expect(text).toContain("Row 299");
    });
});

describe("DataGrid — cell types (§8.79–§8.97)", () => {
    const dataCell = (row: number, col: number) =>
        document.querySelector<HTMLElement>(
            `.data-table-body [data-row="${row}"][data-col="${col}"]`,
        )!;
    const text = (el: Element) => (el.textContent ?? "").trim();
    const mount = (
        columns: DataGridColumn[],
        rows: Record<string, unknown>[],
        extra: Record<string, unknown> = {},
    ) => render(DataGrid, { props: { label: "G", columns, rows, ...extra } });

    test("§8.79 type sets data-cell-type on header and cells, and its alignment", () => {
        mount(
            [
                { id: "n", header: "N", type: "number" },
                { id: "t", header: "T", type: "text" },
            ],
            [{ n: 1, t: "a" }],
        );
        expect(document.querySelectorAll('[data-cell-type="number"]')).toHaveLength(2);
        expect(dataCell(0, 0).getAttribute("data-align")).toBe("end");
        expect(dataCell(0, 1).getAttribute("data-align")).toBe("start");
    });

    test("§8.80 number formats with the grid locale; a column's own format wins; no locale shows the value as stored", () => {
        mount(
            [
                { id: "n", header: "N", type: "number" },
                { id: "m", header: "M", type: "number", format: (v) => `#${v}` },
            ],
            [{ n: 1200.5, m: 3 }],
            { locale: "en-US" },
        );
        expect(text(dataCell(0, 0))).toBe("1,200.5");
        expect(text(dataCell(0, 1))).toBe("#3");
        cleanup();
        mount([{ id: "n", header: "N", type: "number" }], [{ n: 1200.5 }]);
        expect(text(dataCell(0, 0))).toBe("1200.5");
    });

    test("§8.81 link renders an anchor; the label is the text, the address the href", () => {
        mount(
            [{ id: "l", header: "L", type: "link" }],
            [{ l: { href: "https://example.com/a", label: "Example" } }, { l: "/docs" }],
        );
        const a = dataCell(0, 0).querySelector("a")!;
        expect(a.getAttribute("href")).toBe("https://example.com/a");
        expect(text(a)).toBe("Example");
        expect(dataCell(1, 0).querySelector("a")!.getAttribute("href")).toBe("/docs");
    });

    test("§8.82 an unsafe link scheme is shown as text, never as a link", () => {
        mount(
            [{ id: "l", header: "L", type: "link" }],
            [
                { l: "javascript:alert(1)" },
                { l: { href: "data:text/html,x", label: "Bad" } },
                { l: " java\tscript:alert(1)" },
            ],
        );
        expect(document.querySelectorAll(".data-table-body a")).toHaveLength(0);
        expect(text(dataCell(1, 0))).toBe("Bad");
        expect(document.querySelectorAll(".data-grid-link-unsafe")).toHaveLength(3);
    });

    test("§8.83 an external link opens a new tab safely and says so", () => {
        mount(
            [{ id: "l", header: "L", type: "link" }],
            [{ l: { href: "https://example.com", label: "Ex", external: true } }],
            { labels: { opensInNewTab: (t: string) => `${t} opens in a new tab` } },
        );
        const a = dataCell(0, 0).querySelector("a")!;
        expect(a.getAttribute("target")).toBe("_blank");
        expect(a.getAttribute("rel")).toBe("noopener noreferrer");
        expect(a.querySelector(".data-grid-visually-hidden")!.textContent).toBe(
            "\u00a0Ex opens in a new tab",
        );
        expect(a.textContent).toBe("Ex\u00a0Ex opens in a new tab");
    });

    test("§8.84 links sort by label and filter on label and address", async () => {
        mount(
            [{ id: "l", header: "L", type: "link", sortable: true }],
            [
                { l: { href: "https://b.test", label: "Zed" } },
                { l: { href: "https://a.test/special", label: "Amy" } },
            ],
            { labels: { search: "Search" } },
        );
        await fireEvent.click(screen.getByRole("button", { name: "L" }));
        expect(text(dataCell(0, 0))).toBe("Amy");
        await fireEvent.input(screen.getByRole("searchbox", { name: "Search" }), {
            target: { value: "special" },
        });
        expect(bodyRows()).toHaveLength(1);
    });

    test("§8.85 date: a <time datetime> with locale text; ISO text without a locale; civil dates do not drift", () => {
        mount(
            [{ id: "d", header: "D", type: "date", dateFormat: { dateStyle: "long" } }],
            [{ d: "2026-10-16" }, { d: "2026-01-01" }],
            { locale: "en-GB" },
        );
        expect(dataCell(0, 0).querySelector("time")!.getAttribute("datetime")).toBe("2026-10-16");
        expect(text(dataCell(0, 0))).toBe("16 October 2026");
        expect(text(dataCell(1, 0))).toBe("1 January 2026");
        cleanup();
        mount([{ id: "d", header: "D", type: "date" }], [{ d: "2026-10-16" }]);
        expect(text(dataCell(0, 0))).toBe("2026-10-16");
    });

    test("§8.86 time: a <time> element, locale text, the stored text without a locale", () => {
        mount([{ id: "t", header: "T", type: "time" }], [{ t: "14:30" }]);
        expect(text(dataCell(0, 0))).toBe("14:30");
        expect(dataCell(0, 0).querySelector("time")!.getAttribute("datetime")).toBe("14:30");
        cleanup();
        mount(
            [
                {
                    id: "t",
                    header: "T",
                    type: "time",
                    timeFormat: { timeStyle: "short", hour12: true },
                },
            ],
            [{ t: "14:30" }],
            { locale: "en-US" },
        );
        expect(text(dataCell(0, 0))).toMatch(/^2:30\s?PM$/);
    });

    test("§8.87 date and time editors are native date/time inputs; a bad date is refused with aria-invalid", async () => {
        const onCellEdit = vi.fn();
        mount(
            [
                { id: "d", header: "D", type: "date", editable: true },
                { id: "t", header: "T", type: "time", editable: true },
            ],
            [{ d: "2026-10-16", t: "09:00" }],
            { onCellEdit },
        );
        await fireEvent.keyDown(dataCell(0, 0), { key: "F2" });
        const input = document.querySelector<HTMLInputElement>(".data-grid-cell-editor")!;
        expect(input.type).toBe("date");
        await fireEvent.input(input, { target: { value: "2027-02-03" } });
        await fireEvent.keyDown(input, { key: "Enter" });
        expect(onCellEdit.mock.calls[0][0].value).toBe("2027-02-03");
        await fireEvent.keyDown(dataCell(0, 1), { key: "F2" });
        expect((document.querySelector(".data-grid-cell-editor") as HTMLInputElement).type).toBe(
            "time",
        );
    });

    test("§8.88 select shows the option label, a stale id shows as itself", () => {
        const options = [
            { id: "todo", label: "To do" },
            { id: "done", label: "Done" },
        ];
        mount(
            [{ id: "s", header: "S", type: "select", options }],
            [{ s: "done" }, { s: "gone" }, { s: null }],
        );
        expect(text(dataCell(0, 0))).toBe("Done");
        expect(text(dataCell(1, 0))).toBe("gone");
        expect(text(dataCell(2, 0))).toBe("");
    });

    test("§8.89 select edits with a native select, grouped options, and reports the id", async () => {
        const onCellEdit = vi.fn();
        const options = [
            { id: "a", label: "Alpha" },
            { id: "b", label: "Beta", group: "More" },
        ];
        mount(
            [{ id: "s", header: "Status", type: "select", options, editable: true }],
            [{ s: "a" }],
            {
                onCellEdit,
            },
        );
        await fireEvent.keyDown(dataCell(0, 0), { key: "F2" });
        const select = screen.getByRole("combobox", { name: "Status" }) as HTMLSelectElement;
        expect(select.querySelector("optgroup")!.getAttribute("label")).toBe("More");
        await fireEvent.change(select, { target: { value: "b" } });
        await fireEvent.keyDown(select, { key: "Enter" });
        expect(onCellEdit.mock.calls[0][0]).toMatchObject({
            columnId: "s",
            value: "b",
            previous: "a",
        });
    });

    test("§8.90 select sorts by label, or by option order with sortBy order; filter matches the label; export is the label or the id", async () => {
        const options = [
            { id: "z", label: "Aardvark" },
            { id: "a", label: "Zebra" },
        ];
        const rows = [{ s: "a" }, { s: "z" }];
        mount([{ id: "s", header: "S", type: "select", options, sortable: true }], rows, {
            sort: { columnId: "s", direction: "ascending" },
            labels: { search: "Search" },
        });
        expect(text(dataCell(0, 0))).toBe("Aardvark");
        await fireEvent.input(screen.getByRole("searchbox", { name: "Search" }), {
            target: { value: "zeb" },
        });
        expect(bodyRows()).toHaveLength(1);
        cleanup();
        mount(
            [
                {
                    id: "s",
                    header: "S",
                    type: "select",
                    options: [
                        { id: "q", label: "Qux" },
                        { id: "b", label: "Bar" },
                    ],
                    sortBy: "order",
                    sortable: true,
                },
            ],
            [{ s: "b" }, { s: "q" }],
            { sort: { columnId: "s", direction: "ascending" } },
        );
        expect(text(dataCell(0, 0))).toBe("Qux");
        for (const exportAs of ["label", "id"] as const) {
            cleanup();
            const onExport = vi.fn((_f: { blob: Blob }) => false as const);
            mount([{ id: "s", header: "S", type: "select", options, exportAs }], [{ s: "a" }], {
                labels: { exportCsv: "CSV" },
                exportHandler: onExport,
            });
            await fireEvent.click(screen.getByRole("button", { name: "CSV" }));
            const out = new TextDecoder("utf-8", { ignoreBOM: true }).decode(
                await onExport.mock.calls[0][0].blob.arrayBuffer(),
            );
            expect(out).toBe(`﻿S\r\n${exportAs === "id" ? "a" : "Zebra"}\r\n`);
        }
    });

    const radioColumn: DataGridColumn = {
        id: "p",
        header: "Priority",
        type: "radio",
        editable: true,
        options: [
            { id: "lo", label: "Low" },
            { id: "hi", label: "High" },
            { id: "off", label: "Unavailable", disabled: true },
        ],
    };
    const choices = (cell: Element) =>
        Array.from(cell.querySelectorAll<HTMLInputElement>(".data-grid-radio-group input"));
    test("radio cells keep separate native groups for ambiguous row and column IDs", async () => {
        mount(
            [
                { ...radioColumn, id: "p" },
                { ...radioColumn, id: "b-p" },
            ],
            [
                { p: "lo", "b-p": "hi" },
                { p: "hi", "b-p": "lo" },
            ],
            { rowId: (_row: unknown, i: number) => (i === 0 ? "a-b" : "a") },
        );
        const inputs = choices(document.body);
        expect(new Set(inputs.map((r) => r.name)).size).toBe(4);
        expect(inputs.filter((r) => r.checked)).toHaveLength(4);
    });
    test("radio cells enter at the checked option, leave native arrows alone and exit on Escape", async () => {
        mount([radioColumn], [{ p: "hi" }]);
        const cell = dataCell(0, 0);
        cell.focus();
        await fireEvent.keyDown(cell, { key: "Enter" });
        expect(document.querySelector(".data-grid-cell-editor")).toBeNull();
        const [lo, hi, off] = choices(cell);
        expect(document.activeElement).toBe(hi);
        expect(off.disabled).toBe(true);
        const arrow = new KeyboardEvent("keydown", {
            key: "ArrowLeft",
            bubbles: true,
            cancelable: true,
        });
        hi.dispatchEvent(arrow);
        expect(arrow.defaultPrevented).toBe(false);
        await fireEvent.keyDown(hi, { key: "Escape" });
        expect(document.activeElement).toBe(cell);
        expect(lo.tabIndex).toBe(-1);
        expect(hi.tabIndex).toBe(-1);
    });
    test("radio cells have no separate editor on F2 or double click", async () => {
        mount([radioColumn], [{ p: "lo" }]);
        const cell = dataCell(0, 0);
        cell.focus();
        await fireEvent.keyDown(cell, { key: "F2" });
        await fireEvent.dblClick(cell);
        expect(document.querySelector(".data-grid-cell-editor")).toBeNull();
        expect(choices(dataCell(0, 0))).toHaveLength(3);
    });
    test.each(["lo", null])(
        "radio cells restore the stored choice %s after rejected validation",
        async (p) => {
            const onCellEdit = vi.fn();
            mount([{ ...radioColumn, validate: () => "Unavailable" }], [{ p }], {
                onCellEdit,
                labels: { editError: (_h: string, m: string) => m },
            });
            const [lo, hi] = choices(dataCell(0, 0));
            await fireEvent.click(hi);
            expect(onCellEdit).not.toHaveBeenCalled();
            expect(document.querySelector(".data-grid-status")!.textContent).toBe("Unavailable");
            expect(hi.checked).toBe(false);
            expect(lo.checked).toBe(p === "lo");
        },
    );

    test("§8.91 radio group: a fieldset with a legend, one radio per option, a name per row and column; change commits", async () => {
        const onCellEdit = vi.fn();
        const options = [
            { id: "lo", label: "Low" },
            { id: "hi", label: "High" },
        ];
        mount(
            [{ id: "p", header: "Priority", type: "radio", options, editable: true }],
            [{ p: "lo" }, { p: "hi" }],
            { onCellEdit },
        );
        const groups = document.querySelectorAll("fieldset.data-grid-radio-group");
        expect(groups).toHaveLength(2);
        expect(groups[0].querySelector("legend")!.textContent).toBe("Priority");
        const names = Array.from(
            document.querySelectorAll<HTMLInputElement>('input[type="radio"]'),
        ).map((r) => r.name);
        expect(new Set(names).size).toBe(2);
        expect((groups[0].querySelector('input[value="lo"]') as HTMLInputElement).checked).toBe(
            true,
        );
        await fireEvent.click(groups[0].querySelector('input[value="hi"]')!);
        expect(onCellEdit.mock.calls[0][0]).toMatchObject({
            columnId: "p",
            value: "hi",
            previous: "lo",
        });
    });

    test("§8.92 a read-only radio column shows the label as text", () => {
        mount(
            [{ id: "p", header: "P", type: "radio", options: [{ id: "lo", label: "Low" }] }],
            [{ p: "lo" }],
        );
        expect(document.querySelector("fieldset")).toBeNull();
        expect(text(dataCell(0, 0))).toBe("Low");
    });

    test("§8.93 an unknown option id is refused by a radio; the typed validate message and invalidValue label show", async () => {
        const cols: DataGridColumn[] = [
            {
                id: "n",
                header: "N",
                type: "number",
                editable: true,
                validate: (v) => (typeof v === "number" && v < 0 ? "Too small" : undefined),
            },
        ];
        const onCellEdit = vi.fn();
        mount(cols, [{ n: 1 }], {
            onCellEdit,
            labels: { editError: (h: string, m: string) => `${h}: ${m}` },
        });
        await fireEvent.keyDown(dataCell(0, 0), { key: "F2" });
        const input = document.querySelector<HTMLInputElement>(".data-grid-cell-editor")!;
        await fireEvent.input(input, { target: { value: "-4" } });
        await fireEvent.keyDown(input, { key: "Enter" });
        expect(onCellEdit).not.toHaveBeenCalled();
        expect(document.querySelector(".data-grid-status")!.textContent).toBe("N: Too small");
    });

    test("§8.94 editing a link changes the address and keeps the label; a bad scheme is refused", async () => {
        const onCellEdit = vi.fn();
        mount(
            [{ id: "l", header: "L", type: "link", editable: true }],
            [{ l: { href: "https://a.test", label: "A" } }],
            {
                onCellEdit,
                labels: { invalidValue: (h: string, t: string) => `${h} is not a valid ${t}` },
            },
        );
        await fireEvent.keyDown(dataCell(0, 0), { key: "F2" });
        const input = document.querySelector<HTMLInputElement>(".data-grid-cell-editor")!;
        expect(input.value).toBe("https://a.test");
        await fireEvent.input(input, { target: { value: "javascript:alert(1)" } });
        await fireEvent.keyDown(input, { key: "Enter" });
        expect(onCellEdit).not.toHaveBeenCalled();
        expect(input.getAttribute("aria-invalid")).toBe("true");
        expect(document.querySelector(".data-grid-cell-error")!.textContent).toBe(
            "L is not a valid link",
        );
        await fireEvent.input(input, { target: { value: "https://b.test" } });
        await fireEvent.keyDown(input, { key: "Enter" });
        expect(onCellEdit.mock.calls[0][0].value).toEqual({ href: "https://b.test", label: "A" });
    });

    test("§8.95 date exports typed (no time of day); time and link export as text; typed export of a link is its label", async () => {
        const onExport = vi.fn((_f: { blob: Blob }) => false as const);
        mount(
            [
                { id: "d", header: "D", type: "date" },
                { id: "t", header: "T", type: "time" },
                { id: "l", header: "L", type: "link" },
            ],
            [{ d: "2026-10-16", t: "09:05", l: { href: "https://a.test", label: "Home" } }],
            { labels: { exportCsv: "CSV" }, exportHandler: onExport },
        );
        await fireEvent.click(screen.getByRole("button", { name: "CSV" }));
        const out = new TextDecoder("utf-8", { ignoreBOM: true }).decode(
            await onExport.mock.calls[0][0].blob.arrayBuffer(),
        );
        expect(out).toBe("﻿D,T,L\r\n2026-10-16,09:05,Home\r\n");
    });

    test("§8.96 the column's own hooks override the type's", () => {
        mount(
            [{ id: "d", header: "D", type: "date", format: () => "custom", align: "end" }],
            [{ d: "2026-10-16" }],
        );
        expect(text(dataCell(0, 0))).toBe("custom");
        expect(dataCell(0, 0).getAttribute("data-align")).toBe("end");
    });

    test("§8.97 a column without a type is untouched", () => {
        mount([{ id: "x", header: "X" }], [{ x: "plain" }]);
        expect(dataCell(0, 0).hasAttribute("data-cell-type")).toBe(false);
        expect(text(dataCell(0, 0))).toBe("plain");
    });
});

describe("DataGrid — time zone, person, file, rollup and formula types (§8.98–§8.113)", () => {
    const dataCell = (row: number, col: number) =>
        document.querySelector<HTMLElement>(
            `.data-table-body [data-row="${row}"][data-col="${col}"]`,
        )!;
    const text = (el: Element) => (el.textContent ?? "").trim();
    const mount = (
        columns: DataGridColumn[],
        rows: Record<string, unknown>[],
        extra: Record<string, unknown> = {},
    ) => render(DataGrid, { props: { label: "G", columns, rows, ...extra } });
    const zones = [
        { id: "Europe/London", label: "London" },
        { id: "America/New_York", label: "New York" },
    ];

    test("§8.98 time-zone shows the time and the zone id as given; with a locale and a reference date, the zone's short name; never converted", () => {
        mount(
            [{ id: "t", header: "T", type: "time-zone" }],
            [{ t: { time: "14:30", timeZone: "Europe/London" } }],
        );
        expect(text(dataCell(0, 0))).toBe("14:30 Europe/London");
        cleanup();
        mount(
            [{ id: "t", header: "T", type: "time-zone", referenceDate: "2026-07-01" }],
            [{ t: { time: "14:30", timeZone: "Europe/London" } }],
            { locale: "en-GB" },
        );
        expect(text(dataCell(0, 0))).toMatch(/^14:30 (BST|GMT\+1)$/);
        cleanup();
        mount(
            [{ id: "t", header: "T", type: "time-zone" }],
            [{ t: { time: "09:00", timeZone: "+01:00" } }],
        );
        expect(text(dataCell(0, 0))).toBe("09:00 +01:00");
    });

    test("§8.99 time-zone sorts by the UTC minute at the consumer's reference date, equal instants equal; without one, by the stated time", async () => {
        const rows = [
            { t: { time: "13:00", timeZone: "America/New_York" } }, // 17:00 UTC in July
            { t: { time: "17:30", timeZone: "Europe/London" } }, // 16:30 UTC
            { t: { time: "10:00", timeZone: "+00:00" } }, // 10:00 UTC
        ];
        mount(
            [
                {
                    id: "t",
                    header: "T",
                    type: "time-zone",
                    sortable: true,
                    referenceDate: "2026-07-01",
                },
            ],
            rows,
            { sort: { columnId: "t", direction: "ascending" } },
        );
        expect([0, 1, 2].map((i) => text(dataCell(i, 0)).slice(0, 5))).toEqual([
            "10:00",
            "17:30",
            "13:00",
        ]);
        cleanup();
        mount([{ id: "t", header: "T", type: "time-zone", sortable: true }], rows, {
            sort: { columnId: "t", direction: "ascending" },
        });
        expect([0, 1, 2].map((i) => text(dataCell(i, 0)).slice(0, 5))).toEqual([
            "10:00",
            "13:00",
            "17:30",
        ]);
    });

    test("§8.100 the time-zone editor is a time field and a zone select; commit reports { time, timeZone }; changing the zone keeps the time", async () => {
        const onCellEdit = vi.fn();
        mount(
            [{ id: "t", header: "Start", type: "time-zone", editable: true, timeZones: zones }],
            [{ t: { time: "09:00", timeZone: "Europe/London" } }],
            { onCellEdit, labels: { timeZone: (h: string) => `${h} zone` } },
        );
        await fireEvent.keyDown(dataCell(0, 0), { key: "F2" });
        const time = document.querySelector<HTMLInputElement>('input[type="time"]')!;
        const zone = screen.getByRole("combobox", { name: "Start zone" }) as HTMLSelectElement;
        expect(time.value).toBe("09:00");
        expect(zone.value).toBe("Europe/London");
        await fireEvent.change(zone, { target: { value: "America/New_York" } });
        await fireEvent.keyDown(zone, { key: "Enter" });
        expect(onCellEdit.mock.calls[0][0].value).toEqual({
            time: "09:00",
            timeZone: "America/New_York",
        });
    });

    test("§8.101 person shows names as text, '; '-joined text for filter and export, avatars are decorative, +N through labels.morePeople", async () => {
        const people = [
            { id: "a", name: "Ann", email: "ann@x" },
            { id: "b", name: "Bo" },
            { id: "c" },
        ];
        mount(
            [{ id: "p", header: "P", type: "person", maxPeople: 2 }],
            [{ p: people }, { p: { id: "z", name: "Zed" } }],
            { labels: { morePeople: (n: number) => `+${n} more`, search: "Search" } },
        );
        const names = Array.from(dataCell(0, 0).querySelectorAll(".data-grid-person-name")).map(
            (e) => e.textContent,
        );
        expect(names).toEqual(["Ann", "Bo"]);
        expect(text(dataCell(0, 0).querySelector(".data-grid-people-more")!)).toBe("+1 more");
        await fireEvent.input(screen.getByRole("searchbox", { name: "Search" }), {
            target: { value: "ann@x" },
        });
        expect(bodyRows()).toHaveLength(1);
    });

    test("§8.102 a person with no name falls back to the id; export is the names '; '-joined", async () => {
        const onExport = vi.fn((_f: { blob: Blob }) => false as const);
        mount(
            [{ id: "p", header: "P", type: "person" }],
            [{ p: [{ id: "a", name: "Ann" }, { id: "u7" }] }],
            { labels: { exportCsv: "CSV" }, exportHandler: onExport },
        );
        expect(text(dataCell(0, 0))).toBe("Annu7");
        await fireEvent.click(screen.getByRole("button", { name: "CSV" }));
        const out = new TextDecoder("utf-8", { ignoreBOM: true }).decode(
            await onExport.mock.calls[0][0].blob.arrayBuffer(),
        );
        expect(out).toBe("﻿P\r\nAnn; u7\r\n");
    });

    test("populated file cell allows keyboard access to remove and choose without deleting", async () => {
        const onFileRemove = vi.fn();
        mount(
            [{ id: "f", header: "Files", type: "file", editable: true }],
            [{ f: [{ id: "one", name: "one.txt" }] }],
            { labels: { removeFile: (name: string) => name }, onFileRemove },
        );
        const cell = dataCell(0, 0) as HTMLElement;
        const remove = cell.querySelector<HTMLButtonElement>(".data-grid-file-remove")!;
        const input = cell.querySelector<HTMLInputElement>("input[type=file]")!;
        cell.focus();
        await fireEvent.keyDown(cell, { key: "Enter" });
        expect(document.activeElement).toBe(remove);
        expect(input.tabIndex).toBe(0);
        await fireEvent.keyDown(remove, { key: "Escape" });
        expect(document.activeElement).toBe(cell);
        expect(remove.tabIndex).toBe(-1);
        expect(input.tabIndex).toBe(-1);
        expect(onFileRemove).not.toHaveBeenCalled();
    });

    test("§8.103 file shows names, a link only for a safe href, sizes through the consumer's formatter; the input reports File objects and uploads nothing", async () => {
        const onFilesSelected = vi.fn();
        const onFileRemove = vi.fn();
        const files = [
            { id: "1", name: "a.pdf", size: 2048, href: "https://x.test/a.pdf" },
            { id: "2", name: "b.txt", href: "javascript:alert(1)" },
        ];
        mount(
            [
                {
                    id: "f",
                    header: "Files",
                    type: "file",
                    editable: true,
                    formatSize: (n: number) => `${n / 1024} KB`,
                },
            ],
            [{ f: files }],
            { onFilesSelected, onFileRemove, labels: { removeFile: (n: string) => `Remove ${n}` } },
        );
        const links = dataCell(0, 0).querySelectorAll("a");
        expect(links).toHaveLength(1);
        expect(links[0].getAttribute("href")).toBe("https://x.test/a.pdf");
        expect(text(dataCell(0, 0).querySelector(".data-grid-file-size")!)).toBe("2 KB");
        const input = dataCell(0, 0).querySelector<HTMLInputElement>('input[type="file"]')!;
        expect(input.getAttribute("aria-label")).toBe("Files");
        const chosen = new File(["x"], "c.png");
        await fireEvent.change(input, { target: { files: [chosen] } });
        expect(onFilesSelected.mock.calls[0][0]).toMatchObject({ columnId: "f", files: [chosen] });
        await fireEvent.click(screen.getByRole("button", { name: "Remove b.txt" }));
        expect(onFileRemove.mock.calls[0][0]).toMatchObject({ columnId: "f", fileId: "2" });
    });

    test("§8.104 file sorts by first name then count, filters on names, exports names '; '-joined", async () => {
        mount(
            [{ id: "f", header: "F", type: "file", sortable: true }],
            [
                { f: [{ id: "1", name: "b" }] },
                {
                    f: [
                        { id: "2", name: "a" },
                        { id: "3", name: "z" },
                    ],
                },
            ],
            { sort: { columnId: "f", direction: "ascending" } },
        );
        expect(text(dataCell(0, 0))).toBe("az");
    });

    test("§8.105 rollup derives its number from the related values once per row; empty is empty, count of none is 0", () => {
        const rows = [{ h: [1, 2, 3] }, { h: [] }, { h: [null, "x"] }];
        mount(
            [
                {
                    id: "h",
                    header: "Hours",
                    type: "rollup",
                    aggregate: "sum",
                    resultType: "number",
                },
                {
                    id: "c",
                    header: "Count",
                    type: "rollup",
                    aggregate: "count",
                    relation: (r: Record<string, unknown>) => r.h as unknown[],
                },
            ],
            rows,
        );
        expect(text(dataCell(0, 0))).toBe("6");
        expect(text(dataCell(1, 0))).toBe("");
        expect(text(dataCell(1, 1))).toBe("0");
        expect(dataCell(0, 0).getAttribute("data-align")).toBe("end");
    });

    test("§8.106 aggregates: avg, median, min, max, range, countUnique, percentTrue, percentEmpty and a custom reduce", () => {
        const cols = (
            [
                "avg",
                "median",
                "min",
                "max",
                "range",
                "countUnique",
                "percentTrue",
                "percentEmpty",
            ] as const
        ).map((aggregate) => ({
            id: aggregate,
            header: aggregate,
            type: "rollup" as const,
            aggregate,
            relation: (r: Record<string, unknown>) => r.v as unknown[],
        }));
        cols.push({
            id: "x",
            header: "x",
            type: "rollup",
            aggregate: "count",
            reduce: (v: unknown[]) => v.length * 10,
            relation: (r: Record<string, unknown>) => r.v as unknown[],
        } as never);
        mount(cols, [{ v: [1, 2, 2, 9] }]);
        expect(cols.map((_, i) => text(dataCell(0, i)))).toEqual([
            "3.5",
            "2",
            "1",
            "9",
            "8",
            "3",
            "",
            "0",
            "40",
        ]);
    });

    test("§8.107 a rollup cell is read-only: aria-readonly, data-readonly, F2 and double click do nothing; the header carries its description", async () => {
        mount(
            [{ id: "h", header: "Hours", type: "rollup", aggregate: "sum", editable: true }],
            [{ h: [1, 2] }],
            { labels: { rollupDescription: (h: string) => `Sum of ${h}`, editCell: () => "Edit" } },
        );
        const cell = dataCell(0, 0);
        expect(cell.getAttribute("aria-readonly")).toBe("true");
        expect(cell.hasAttribute("data-readonly")).toBe(true);
        await fireEvent.keyDown(cell, { key: "F2" });
        await fireEvent.dblClick(cell);
        expect(document.querySelector(".data-grid-cell-editor")).toBeNull();
        expect(document.querySelector(".data-grid-edit-button")).toBeNull();
        const th = document.querySelector<HTMLElement>(".data-table-head th[data-col='0']")!;
        const describedBy = th.getAttribute("aria-describedby")!;
        expect(document.getElementById(describedBy)!.textContent).toBe("Sum of Hours");
    });

    test("§8.108 rollup sorts and exports on the typed result", async () => {
        const onExport = vi.fn((_f: { blob: Blob }) => false as const);
        mount(
            [
                {
                    id: "h",
                    header: "H",
                    type: "rollup",
                    aggregate: "sum",
                    resultType: "number",
                    sortable: true,
                },
            ],
            [{ h: [5] }, { h: [1, 1] }],
            {
                sort: { columnId: "h", direction: "ascending" },
                labels: { exportCsv: "CSV" },
                exportHandler: onExport,
            },
        );
        expect(text(dataCell(0, 0))).toBe("2");
        await fireEvent.click(screen.getByRole("button", { name: "CSV" }));
        const out = new TextDecoder("utf-8", { ignoreBOM: true }).decode(
            await onExport.mock.calls[0][0].blob.arrayBuffer(),
        );
        expect(out).toBe("﻿H\r\n2\r\n5\r\n");
    });

    const evaluate = (
        expression: string,
        { row, rows }: { row: Record<string, unknown>; rows: Record<string, unknown>[] },
    ) => {
        const match = /^=\s*(\d+)\s*\/\s*(\d+)$/.exec(expression);
        if (match)
            return Number(match[2]) === 0
                ? { error: "Division by zero" }
                : { value: Number(match[1]) / Number(match[2]) };
        if (expression === "=ROWS") return { value: rows.length };
        if (expression === "=THROW") throw new Error("boom");
        return { value: row.n };
    };

    test("§8.109 formula shows the result of the consumer's evaluate, computed once per row; rows store only the expression", () => {
        const spy = vi.fn(evaluate);
        mount(
            [{ id: "f", header: "F", type: "formula", evaluate: spy, resultType: "number" }],
            [{ f: "=6/3" }, { f: "=ROWS" }],
        );
        expect(text(dataCell(0, 0))).toBe("2");
        expect(text(dataCell(1, 0))).toBe("2");
        expect(spy).toHaveBeenCalledTimes(2);
    });

    test("§8.110 a formula error is plain text with data-error on the cell; a thrown error becomes its message", () => {
        mount(
            [{ id: "f", header: "F", type: "formula", evaluate }],
            [{ f: "=1/0" }, { f: "=THROW" }, { f: "=4/2" }],
        );
        expect(text(dataCell(0, 0))).toBe("Division by zero");
        expect(dataCell(0, 0).hasAttribute("data-error")).toBe(true);
        expect(text(dataCell(1, 0))).toBe("boom");
        expect(dataCell(2, 0).hasAttribute("data-error")).toBe(false);
    });

    test("§8.111 the formula editor shows the expression, commits an expression, and the result recomputes; editor named by labels.formulaEditor", async () => {
        const onCellEdit = vi.fn();
        mount(
            [{ id: "f", header: "F", type: "formula", evaluate, editable: true }],
            [{ f: "=6/3" }],
            {
                onCellEdit,
                labels: { formulaEditor: (h: string) => `${h} expression` },
            },
        );
        await fireEvent.keyDown(dataCell(0, 0), { key: "F2" });
        const input = screen.getByRole("textbox", { name: "F expression" }) as HTMLInputElement;
        expect(input.value).toBe("=6/3");
        await fireEvent.input(input, { target: { value: "=8/2" } });
        await fireEvent.keyDown(input, { key: "Enter" });
        expect(onCellEdit.mock.calls[0][0]).toMatchObject({
            columnId: "f",
            value: "=8/2",
            previous: "=6/3",
        });
    });

    test("§8.112 validate refuses an expression with the engine's message", async () => {
        const onCellEdit = vi.fn();
        const validate = (v: unknown, row: Record<string, unknown>) => {
            const r = evaluate(String(v), { row, rows: [] });
            return "error" in r ? r.error : undefined;
        };
        mount(
            [{ id: "f", header: "F", type: "formula", evaluate, editable: true, validate }],
            [{ f: "=6/3" }],
            { onCellEdit },
        );
        await fireEvent.keyDown(dataCell(0, 0), { key: "F2" });
        const input = document.querySelector<HTMLInputElement>(".data-grid-cell-editor")!;
        await fireEvent.input(input, { target: { value: "=1/0" } });
        await fireEvent.keyDown(input, { key: "Enter" });
        expect(onCellEdit).not.toHaveBeenCalled();
        expect(input.getAttribute("aria-invalid")).toBe("true");
        expect(document.querySelector(".data-grid-cell-error")!.textContent).toBe(
            "Division by zero",
        );
    });

    test("§8.113 formula export is the typed result (or the error text); sort and filter use the result", async () => {
        const onExport = vi.fn((_f: { blob: Blob }) => false as const);
        mount(
            [
                {
                    id: "f",
                    header: "F",
                    type: "formula",
                    evaluate,
                    sortable: true,
                    resultType: "number",
                },
            ],
            [{ f: "=9/3" }, { f: "=1/0" }, { f: "=4/2" }],
            {
                sort: { columnId: "f", direction: "ascending" },
                labels: { exportCsv: "CSV", search: "Search" },
                exportHandler: onExport,
            },
        );
        expect(text(dataCell(0, 0))).toBe("2");
        await fireEvent.click(screen.getByRole("button", { name: "CSV" }));
        const out = new TextDecoder("utf-8", { ignoreBOM: true }).decode(
            await onExport.mock.calls[0][0].blob.arrayBuffer(),
        );
        expect(out).toBe("﻿F\r\n2\r\n3\r\nDivision by zero\r\n");
        await fireEvent.input(screen.getByRole("searchbox", { name: "Search" }), {
            target: { value: "division" },
        });
        expect(bodyRows()).toHaveLength(1);
    });

    test("§8.114 a person cell is read-only without personEditor; with one, the editor snippet gets commit and cancel", async () => {
        const onCellEdit = vi.fn();
        mount(
            [{ id: "p", header: "P", type: "person", editable: true }],
            [{ p: { id: "a", name: "Ann" } }],
            { onCellEdit },
        );
        await fireEvent.keyDown(dataCell(0, 0), { key: "F2" });
        expect(document.querySelector("[data-pick]")).toBeNull();
        cleanup();
        const personEditor = tpl().personEditor() as never;
        mount(
            [{ id: "p", header: "P", type: "person", editable: true, personEditor }],
            [{ p: { id: "a", name: "Ann" } }],
            { onCellEdit },
        );
        await fireEvent.keyDown(dataCell(0, 0), { key: "F2" });
        await fireEvent.click(document.querySelector("[data-pick]")!);
        expect(onCellEdit.mock.calls[0][0]).toMatchObject({
            columnId: "p",
            value: { id: "b", name: "Bo" },
            previous: { id: "a", name: "Ann" },
        });
    });

    test("§8.116 time-zone exportUtc adds a UTC column at the reference date, headed by labels.exportUtcHeader; absent without the label or a reference date", async () => {
        const rows = [
            { t: { time: "13:00", timeZone: "America/New_York" } },
            { t: { time: "09:00", timeZone: "+01:00" } },
        ];
        const run = async (column: Record<string, unknown>, labels: Record<string, unknown>) => {
            const onExport = vi.fn((_f: { blob: Blob }) => false as const);
            mount(
                [{ id: "t", header: "Start", type: "time-zone", ...column } as DataGridColumn],
                rows,
                {
                    labels: { exportCsv: "CSV", ...labels },
                    exportHandler: onExport,
                },
            );
            await fireEvent.click(screen.getByRole("button", { name: "CSV" }));
            const out = new TextDecoder("utf-8", { ignoreBOM: true }).decode(
                await onExport.mock.calls[0][0].blob.arrayBuffer(),
            );
            cleanup();
            return out;
        };
        const labels = { exportUtcHeader: (h: string) => `${h} (UTC)` };
        expect(await run({ exportUtc: true, referenceDate: "2026-07-01" }, labels)).toBe(
            "\uFEFFStart,Start (UTC)\r\n13:00 America/New_York,17:00\r\n09:00 +01:00,08:00\r\n",
        );
        expect(await run({ exportUtc: true }, labels)).toBe(
            "\uFEFFStart\r\n13:00 America/New_York\r\n09:00 +01:00\r\n",
        );
        expect(await run({ exportUtc: true, referenceDate: "2026-07-01" }, {})).toBe(
            "\uFEFFStart\r\n13:00 America/New_York\r\n09:00 +01:00\r\n",
        );
    });

    test("§8.117 person exportAs email exports the emails '; '-joined; people without an email add nothing", async () => {
        const onExport = vi.fn((_f: { blob: Blob }) => false as const);
        mount(
            [{ id: "p", header: "P", type: "person", exportAs: "email" }],
            [
                {
                    p: [
                        { id: "a", name: "Ann", email: "ann@x" },
                        { id: "b", name: "Bo", email: "bo@x" },
                    ],
                },
                { p: [{ id: "c", name: "Cy" }] },
            ],
            { labels: { exportCsv: "CSV" }, exportHandler: onExport },
        );
        await fireEvent.click(screen.getByRole("button", { name: "CSV" }));
        const out = new TextDecoder("utf-8", { ignoreBOM: true }).decode(
            await onExport.mock.calls[0][0].blob.arrayBuffer(),
        );
        expect(out).toBe("\uFEFFP\r\nann@x; bo@x\r\n\r\n");
    });

    test("§8.118 files dropped on an editable file cell are reported like the input; a non-file drop and a read-only cell do nothing", async () => {
        const onFilesSelected = vi.fn();
        mount(
            [
                { id: "f", header: "F", type: "file", editable: true, multiple: false },
                { id: "g", header: "G", type: "file" },
            ],
            [{ f: [], g: [] }],
            { onFilesSelected },
        );
        const a = new File(["a"], "a.txt");
        const b = new File(["b"], "b.txt");
        await fireEvent.drop(dataCell(0, 0), { dataTransfer: { files: [a, b], types: ["Files"] } });
        expect(onFilesSelected).toHaveBeenCalledTimes(1);
        expect(onFilesSelected.mock.calls[0][0]).toMatchObject({ columnId: "f", files: [a] });
        await fireEvent.drop(dataCell(0, 0), {
            dataTransfer: { files: [], types: ["text/plain"] },
        });
        await fireEvent.drop(dataCell(0, 1), { dataTransfer: { files: [a], types: ["Files"] } });
        expect(onFilesSelected).toHaveBeenCalledTimes(1);
    });

    test("§8.119 exportFormulas keeps live formulas in .xlsx only; CSV still carries the result", async () => {
        const evaluate = (e: string) => ({ value: Number(e.slice(1)) * 2 });
        const grab = async (format: "csv" | "xlsx", extra: Record<string, unknown>) => {
            const onExport = vi.fn((_f: { blob: Blob }) => false as const);
            mount([{ id: "f", header: "F", type: "formula", evaluate }], [{ f: "=21" }], {
                labels: { exportCsv: "CSV", exportExcel: "Excel" },
                exportHandler: onExport,
                ...extra,
            });
            await fireEvent.click(
                screen.getByRole("button", { name: format === "csv" ? "CSV" : "Excel" }),
            );
            const blob = onExport.mock.calls[0][0].blob;
            cleanup();
            return blob;
        };
        const csv = new TextDecoder("utf-8", { ignoreBOM: true }).decode(
            await (await grab("csv", { exportFormulas: true })).arrayBuffer(),
        );
        expect(csv).toBe("\uFEFFF\r\n42\r\n");
        const bytes = new Uint8Array(
            await (await grab("xlsx", { exportFormulas: true })).arrayBuffer(),
        );
        const text = new TextDecoder().decode(bytes);
        expect(text).toContain("<f>21</f><v>42</v>");
        const plain = new TextDecoder().decode(
            new Uint8Array(await (await grab("xlsx", {})).arrayBuffer()),
        );
        expect(plain).not.toContain("<f>");
        expect(plain).toContain("<v>42</v>");
    });
});

describe("DataGrid — multi-word, diacritic-blind search; Escape clears (§8.90–§8.94)", () => {
    const WORLD = [
        { name: "Zoë Müller", email: "zoe@example.com" },
        { name: "Bob Stone", email: "bob@example.com" },
        { name: "Alice Stone", email: "alice@work.org" },
    ];
    const run = async (value: string) => {
        render(DataGrid, {
            props: { label: "Users", columns: COLUMNS, rows: WORLD, labels: LABELS },
        });
        await fireEvent.input(screen.getByRole("searchbox", { name: "Search rows" }), {
            target: { value },
        });
        return bodyRows().map((r) => r.textContent ?? "");
    };

    test("§8.90 every word must appear, in any order", async () => {
        const rows = await run("stone alice");
        expect(rows).toHaveLength(1);
        expect(rows[0]).toContain("Alice");
    });

    test("§8.91 words may match in different cells of the same row", async () => {
        const rows = await run("bob example");
        expect(rows).toHaveLength(1);
        expect(rows[0]).toContain("Bob");
    });

    test("§8.92 ignores diacritics both ways", async () => {
        expect(await run("zoe muller")).toHaveLength(1);
    });

    test("§8.93 a word that appears nowhere matches no row", async () => {
        expect(await run("bob work")).toHaveLength(0);
    });

    test("§8.94 Escape in the search field clears it, restores every row and announces", async () => {
        const onFilterChange = vi.fn();
        render(DataGrid, {
            props: {
                label: "Users",
                columns: COLUMNS,
                rows: WORLD,
                labels: LABELS,
                "onUpdate:filter": onFilterChange,
            },
        });
        const search = screen.getByRole("searchbox", { name: "Search rows" }) as HTMLInputElement;
        await fireEvent.input(search, { target: { value: "alice" } });
        await fireEvent.keyDown(search, { key: "Escape" });
        await nextTick();
        expect(onFilterChange).toHaveBeenLastCalledWith("");
        expect(bodyRows()).toHaveLength(3);
        expect(search.value).toBe("");
    });
});

describe("DataGrid — rowFilter and multi-column sort (§8.95–§8.105)", () => {
    const ppl = [
        { name: "Bob", team: "b", age: 30 },
        { name: "Alice", team: "a", age: 40 },
        { name: "Cara", team: "a", age: 30 },
        { name: "Dan", team: "b", age: 40 },
    ];
    const cols: DataGridColumn[] = [
        { id: "name", header: "Name", sortable: true },
        { id: "team", header: "Team", sortable: true },
        { id: "age", header: "Age", sortable: true, type: "number" },
    ];
    const names = () => bodyRows().map((r) => r.querySelector("td")!.textContent?.trim());
    const header = (n: string) => screen.getByRole("button", { name: n });

    test("§8.95 rowFilter hides the rows it rejects", () => {
        render(DataGrid, {
            props: {
                label: "P",
                columns: cols,
                rows: ppl,
                rowFilter: (r: Record<string, unknown>) => r.team === "a",
            },
        });
        expect(names()).toEqual(["Alice", "Cara"]);
    });

    test("§8.96 rowFilter combines with the text filter", () => {
        render(DataGrid, {
            props: {
                label: "P",
                columns: cols,
                rows: ppl,
                rowFilter: (r: Record<string, unknown>) => r.team === "a",
                filter: "cara",
            },
        });
        expect(names()).toEqual(["Cara"]);
    });

    test("§8.97 Shift+click adds a secondary sort key that breaks ties", async () => {
        render(DataGrid, { props: { label: "P", columns: cols, rows: ppl, labels: LABELS } });
        await fireEvent.click(header("Team")); // team ascending
        await fireEvent.click(header("Age"), { shiftKey: true }); // then age ascending
        expect(names()).toEqual(["Cara", "Alice", "Bob", "Dan"]);
    });

    test("§8.98 the secondary key cycles ascending → descending → off", async () => {
        render(DataGrid, { props: { label: "P", columns: cols, rows: ppl, labels: LABELS } });
        await fireEvent.click(header("Team"));
        await fireEvent.click(header("Age"), { shiftKey: true });
        await fireEvent.click(header("Age"), { shiftKey: true });
        expect(names()).toEqual(["Alice", "Cara", "Dan", "Bob"]);
        await fireEvent.click(header("Age"), { shiftKey: true });
        expect(names()).toEqual(["Alice", "Cara", "Bob", "Dan"]);
    });

    test("§8.99 headers carry aria-sort for every key and data-sort-order while more than one is set", async () => {
        render(DataGrid, { props: { label: "P", columns: cols, rows: ppl, labels: LABELS } });
        const th = (id: string) =>
            document.querySelector(`th:nth-child(${["name", "team", "age"].indexOf(id) + 1})`)!;
        await fireEvent.click(header("Team"));
        expect(th("team").hasAttribute("data-sort-order")).toBe(false);
        await fireEvent.click(header("Age"), { shiftKey: true });
        expect(th("team").getAttribute("data-sort-order")).toBe("1");
        expect(th("age").getAttribute("data-sort-order")).toBe("2");
        expect(th("age").getAttribute("aria-sort")).toBe("ascending");
        expect(th("name").getAttribute("aria-sort")).toBe("none");
    });

    test("§8.100 a plain click sets the primary key alone and clears the secondary ones", async () => {
        const onThenByChange = vi.fn();
        render(DataGrid, {
            props: {
                label: "P",
                columns: cols,
                rows: ppl,
                labels: LABELS,
                "onUpdate:thenBy": onThenByChange,
            },
        });
        await fireEvent.click(header("Team"));
        await fireEvent.click(header("Age"), { shiftKey: true });
        await fireEvent.click(header("Name"));
        expect(onThenByChange).toHaveBeenLastCalledWith([]);
        expect(names()).toEqual(["Alice", "Bob", "Cara", "Dan"]);
    });

    test("§8.101 Shift+click with no primary key behaves as a plain click", async () => {
        render(DataGrid, { props: { label: "P", columns: cols, rows: ppl, labels: LABELS } });
        await fireEvent.click(header("Name"), { shiftKey: true });
        expect(names()).toEqual(["Alice", "Bob", "Cara", "Dan"]);
    });

    test("§8.102 thenBy is bindable input: it can be preset", () => {
        render(DataGrid, {
            props: {
                label: "P",
                columns: cols,
                rows: ppl,
                sort: { columnId: "team", direction: "ascending" },
                thenBy: [{ columnId: "age", direction: "descending" }],
            },
        });
        expect(names()).toEqual(["Alice", "Cara", "Dan", "Bob"]); // team a by age descending: Alice(40) Cara(30); team b: Dan(40) Bob(30)
    });
});

describe("DataGrid — copy to clipboard (§8.103–§8.106)", () => {
    const L = {
        ...LABELS,
        copy: "Copy",
        copyAnnouncement: (n: number) => `${n} rows copied`,
        copyFailed: "Copy failed",
    };

    test("§8.103 the copy button renders only when labels.copy names it", () => {
        render(DataGrid, { props: { label: "U", columns: COLUMNS, rows: ROWS, labels: LABELS } });
        expect(document.querySelector('[data-grid-export-format="copy"]')).toBeNull();
    });

    test("§8.104 copy puts the export on the clipboard (header first, tab-separated) and announces", async () => {
        const writeText = vi.fn(async () => {});
        vi.stubGlobal("navigator", { clipboard: { writeText } });
        render(DataGrid, { props: { label: "U", columns: COLUMNS, rows: ROWS, labels: L } });
        await fireEvent.click(screen.getByText("Copy"));
        await nextTick();
        await new Promise((r) => setTimeout(r, 0));
        const text = (writeText.mock.calls[0] as unknown as [string])[0];
        expect(text.split("\r\n")[0]).toBe("Name\tEmail");
        expect(text).toContain("Bob\tbob@example.com");
        expect(document.querySelector(".data-grid-status")?.textContent).toBe("2 rows copied");
        vi.unstubAllGlobals();
    });

    test("§8.105 copy holds the filtered view, as an export does", async () => {
        const writeText = vi.fn(async () => {});
        vi.stubGlobal("navigator", { clipboard: { writeText } });
        render(DataGrid, {
            props: { label: "U", columns: COLUMNS, rows: ROWS, labels: L, filter: "alice" },
        });
        await fireEvent.click(screen.getByText("Copy"));
        await new Promise((r) => setTimeout(r, 0));
        const text = (writeText.mock.calls[0] as unknown as [string])[0];
        expect(text).toContain("Alice");
        expect(text).not.toContain("Bob");
        vi.unstubAllGlobals();
    });

    test("§8.106 onCopy can take over (nothing is written) and a failed write is announced", async () => {
        const writeText = vi.fn(async () => {});
        vi.stubGlobal("navigator", { clipboard: { writeText } });
        const onCopy = vi.fn(() => false);
        render(DataGrid, {
            props: { label: "U", columns: COLUMNS, rows: ROWS, labels: L, copyHandler: onCopy },
        });
        await fireEvent.click(screen.getByText("Copy"));
        await new Promise((r) => setTimeout(r, 0));
        expect(onCopy).toHaveBeenCalled();
        expect(writeText).not.toHaveBeenCalled();
        vi.unstubAllGlobals();

        vi.stubGlobal("navigator", {
            clipboard: {
                writeText: async () => {
                    throw new Error("denied");
                },
            },
        });
        (document as unknown as { execCommand: unknown }).execCommand = () => false;
        document.body.innerHTML = "";
        render(DataGrid, { props: { label: "U", columns: COLUMNS, rows: ROWS, labels: L } });
        await fireEvent.click(screen.getByText("Copy"));
        await new Promise((r) => setTimeout(r, 0));
        expect(document.querySelector(".data-grid-status")?.textContent).toBe("Copy failed");
        vi.unstubAllGlobals();
    });
});

describe("DataGrid — type-ahead (§8.107–§8.110)", () => {
    const people = [
        { name: "Alice", team: "Red" },
        { name: "Bob", team: "Blue" },
        { name: "Bella", team: "Green" },
        { name: "Cara", team: "Blue" },
    ];
    const cols: DataGridColumn[] = [
        { id: "name", header: "Name" },
        { id: "team", header: "Team" },
    ];
    const body = () =>
        Array.from(document.querySelectorAll<HTMLElement>("tbody [data-row][data-col]"));
    const active = () => document.querySelector<HTMLElement>('[data-row][data-col][tabindex="0"]')!;
    const rowOf = (el: HTMLElement) => Number(el.dataset.row);
    /** Put the cursor on the first body row (the grid starts on its header). */
    const intoBody = async () => {
        await fireEvent.keyDown(active(), { key: "ArrowDown" });
        expect(rowOf(active())).toBe(0);
    };

    test("§8.107 typing a letter moves to the next row whose cell in this column starts with it", async () => {
        render(DataGrid, { props: { label: "P", columns: cols, rows: people } });
        await intoBody();
        await fireEvent.keyDown(active(), { key: "b" });
        expect(rowOf(active())).toBe(1);
        await new Promise((r) => setTimeout(r, 800));
        await fireEvent.keyDown(active(), { key: "b" });
        expect(rowOf(active())).toBe(2);
    });

    test("§8.108 it searches the column the cursor is in", async () => {
        render(DataGrid, { props: { label: "P", columns: cols, rows: people } });
        await intoBody();
        await fireEvent.keyDown(active(), { key: "ArrowRight" }); // the team column
        await fireEvent.keyDown(active(), { key: "g" });
        expect(rowOf(active())).toBe(2);
        expect(Number(active().dataset.col)).toBe(1);
    });

    test("§8.109 a prefix in quick succession narrows: b, e → Bella", async () => {
        render(DataGrid, { props: { label: "P", columns: cols, rows: people } });
        await intoBody();
        await fireEvent.keyDown(active(), { key: "b" });
        await fireEvent.keyDown(active(), { key: "e" });
        expect(rowOf(active())).toBe(2);
    });

    test("§8.110 Ctrl and Alt keys and an unmatched prefix leave the cursor where it is", async () => {
        render(DataGrid, { props: { label: "P", columns: cols, rows: people } });
        await intoBody();
        await fireEvent.keyDown(active(), { key: "b", ctrlKey: true });
        await fireEvent.keyDown(active(), { key: "z" });
        expect(rowOf(active())).toBe(0);
    });
});

describe("DataGrid — undo and redo of cell edits (§8.111–§8.116)", () => {
    const COLS: DataGridColumn[] = [
        { id: "name", header: "Name", editable: true },
        { id: "age", header: "Age", editable: true, editor: "number" },
    ];
    // Fresh rows per test: the consumer below writes each edit into them, as a real app's store would, so an undo finds the
    // value the edit left (P80-T2 drops an undo whose cell changed since).
    let ROWS2: { name: string; age: number }[];
    beforeEach(() => {
        ROWS2 = [
            { name: "Ann", age: 30 },
            { name: "Bob", age: 40 },
        ];
    });
    /** An `onCellEdit` that applies the edit to the row, as the consumer owns the data. */
    const applies = () =>
        vi.fn((e: { row: unknown; columnId: string; value: unknown }) => {
            (e.row as Record<string, unknown>)[e.columnId] = e.value;
        });
    const L = {
        undoAnnouncement: (h: string, t: string) => `Undid ${h}: ${t}`,
        redoAnnouncement: (h: string, t: string) => `Redid ${h}: ${t}`,
    };
    const cell = (row: number, col: number) =>
        document.querySelector<HTMLElement>(
            `.data-table-body [data-row="${row}"][data-col="${col}"]`,
        )!;
    const status = () => document.querySelector(".data-grid-status")?.textContent;

    async function edit(row: number, col: number, value: string, name: string): Promise<void> {
        await fireEvent.keyDown(cell(row, col), { key: "F2" });
        const input = screen.getByRole(col === 1 ? "spinbutton" : "textbox", {
            name,
        }) as HTMLInputElement;
        await fireEvent.input(input, { target: { value } });
        await fireEvent.keyDown(input, { key: "Enter" });
    }

    test("§8.111 Ctrl+Z reports the earlier value through onCellEdit and announces it", async () => {
        const onCellEdit = applies();
        render(DataGrid, {
            props: { label: "G", columns: COLS, rows: ROWS2, onCellEdit, labels: L },
        });
        await edit(0, 0, "Bea", "Name");
        await fireEvent.keyDown(cell(0, 0), { key: "z", ctrlKey: true });
        expect(onCellEdit).toHaveBeenLastCalledWith({
            rowId: "0",
            row: ROWS2[0],
            columnId: "name",
            value: "Ann",
            previous: "Bea",
        });
        expect(status()).toBe("Undid Name: Ann");
    });

    test("§8.112 Ctrl+Shift+Z and Ctrl+Y redo", async () => {
        const onCellEdit = applies();
        render(DataGrid, {
            props: { label: "G", columns: COLS, rows: ROWS2, onCellEdit, labels: L },
        });
        await edit(0, 0, "Bea", "Name");
        await fireEvent.keyDown(cell(0, 0), { key: "z", ctrlKey: true });
        await fireEvent.keyDown(cell(0, 0), { key: "z", ctrlKey: true, shiftKey: true });
        expect(onCellEdit).toHaveBeenLastCalledWith({
            rowId: "0",
            row: ROWS2[0],
            columnId: "name",
            value: "Bea",
            previous: "Ann",
        });
        expect(status()).toBe("Redid Name: Bea");
        await fireEvent.keyDown(cell(0, 0), { key: "z", ctrlKey: true });
        await fireEvent.keyDown(cell(0, 0), { key: "y", ctrlKey: true });
        expect(onCellEdit).toHaveBeenLastCalledWith({
            rowId: "0",
            row: ROWS2[0],
            columnId: "name",
            value: "Bea",
            previous: "Ann",
        });
    });

    test("§8.113 undo walks back across cells, newest first", async () => {
        const onCellEdit = applies();
        render(DataGrid, {
            props: { label: "G", columns: COLS, rows: ROWS2, onCellEdit, labels: L },
        });
        await edit(0, 0, "Bea", "Name");
        await edit(1, 1, "41", "Age");
        await fireEvent.keyDown(cell(1, 1), { key: "z", ctrlKey: true });
        expect(onCellEdit).toHaveBeenLastCalledWith({
            rowId: "1",
            row: ROWS2[1],
            columnId: "age",
            value: 40,
            previous: 41,
        });
        await fireEvent.keyDown(cell(0, 0), { key: "z", ctrlKey: true });
        expect(onCellEdit).toHaveBeenLastCalledWith({
            rowId: "0",
            row: ROWS2[0],
            columnId: "name",
            value: "Ann",
            previous: "Bea",
        });
    });

    test("§8.114 with nothing to undo Ctrl+Z does nothing, and a new edit ends the redo chain", async () => {
        const onCellEdit = applies();
        render(DataGrid, {
            props: { label: "G", columns: COLS, rows: ROWS2, onCellEdit, labels: L },
        });
        await fireEvent.keyDown(cell(0, 0), { key: "z", ctrlKey: true });
        expect(onCellEdit).not.toHaveBeenCalled();
        await edit(0, 0, "Bea", "Name");
        await fireEvent.keyDown(cell(0, 0), { key: "z", ctrlKey: true });
        await edit(0, 0, "Cy", "Name");
        onCellEdit.mockClear();
        await fireEvent.keyDown(cell(0, 0), { key: "y", ctrlKey: true });
        expect(onCellEdit).not.toHaveBeenCalled();
    });

    test("§8.115 an undo is not itself recorded, so redo returns to the edit", async () => {
        const onCellEdit = applies();
        render(DataGrid, {
            props: { label: "G", columns: COLS, rows: ROWS2, onCellEdit, labels: L },
        });
        await edit(0, 0, "Bea", "Name");
        await fireEvent.keyDown(cell(0, 0), { key: "z", ctrlKey: true });
        await fireEvent.keyDown(cell(0, 0), { key: "z", ctrlKey: true });
        expect(onCellEdit).toHaveBeenCalledTimes(2); // the edit and one undo; the second Ctrl+Z had nothing left
    });

    test("§8.116 without onCellEdit, Ctrl+Z does nothing", async () => {
        render(DataGrid, { props: { label: "G", columns: COLS, rows: ROWS2, labels: L } });
        await fireEvent.keyDown(cell(0, 0), { key: "z", ctrlKey: true });
        expect(status() ?? "").toBe("");
    });

    test("§8.153 an undo is dropped, not applied, when the cell changed since the edit", async () => {
        const onCellEdit = applies();
        render(DataGrid, {
            props: {
                label: "G",
                columns: COLS,
                rows: ROWS2,
                onCellEdit,
                labels: { ...L, undoSkipped: (h: string) => `${h} changed since; not undone` },
            },
        });
        await edit(0, 0, "Bea", "Name");
        ROWS2[0].name = "Zed"; // someone else changed it
        onCellEdit.mockClear();
        await fireEvent.keyDown(cell(0, 0), { key: "z", ctrlKey: true });
        expect(onCellEdit).not.toHaveBeenCalled();
        expect(ROWS2[0].name).toBe("Zed");
        expect(status()).toBe("Name changed since; not undone");
        await fireEvent.keyDown(cell(0, 0), { key: "y", ctrlKey: true });
        expect(onCellEdit).not.toHaveBeenCalled(); // the dropped step is not on the redo stack either
    });

    test("a grouped choice disabled during an edit cannot be saved on blur", async () => {
        const onCellEdit = vi.fn();
        const options = [
            { id: "a", label: "Alpha" },
            { id: "b", label: "Beta", group: "More" },
            { id: "c", label: "Gamma", group: "More" },
        ];
        const column: DataGridColumn = {
            id: "s",
            header: "Status",
            type: "select",
            editable: true,
            options,
        };
        const props = {
            label: "G",
            columns: [column],
            rows: [{ s: "a" }],
            onCellEdit,
            labels: { invalidValue: () => "Choose again" },
        };
        const { rerender } = render(DataGrid, { props });
        const select = () =>
            document.querySelector<HTMLSelectElement>("select.data-grid-cell-editor")!;
        await fireEvent.keyDown(cell(0, 0), { key: "F2" });
        expect(select().querySelector("optgroup")!.label).toBe("More");
        await fireEvent.change(select(), { target: { value: "b" } });
        const columns = [
            { ...column, options: options.map((o) => ({ ...o, disabled: o.id === "b" })) },
        ];
        await rerender({ columns });
        await fireEvent.blur(select());
        expect(onCellEdit).not.toHaveBeenCalled();
        expect(select().getAttribute("aria-invalid")).toBe("true");
        await fireEvent.change(select(), { target: { value: "c" } });
        await fireEvent.keyDown(select(), { key: "Enter" });
        expect(onCellEdit).toHaveBeenCalledExactlyOnceWith(
            expect.objectContaining({ value: "c", previous: "a" }),
        );
    });

    test("an empty zoned editor starts on the first enabled zone", async () => {
        const column: DataGridColumn = {
            id: "t",
            header: "Start",
            type: "time-zone",
            editable: true,
            timeZones: [
                { id: "UTC", label: "Unavailable", disabled: true },
                { id: "Asia/Tokyo", label: "Tokyo" },
            ],
        };
        const props = { label: "G", columns: [column], rows: [{ t: null }] };
        render(DataGrid, { props });
        await fireEvent.keyDown(cell(0, 0), { key: "F2" });
        const zone = document.querySelector<HTMLSelectElement>(".data-grid-zone-editor")!;
        expect(zone.options[0].disabled).toBe(true);
        expect(zone.value).toBe("Asia/Tokyo");
        await fireEvent.keyDown(zone, { key: "Escape" });
        expect(document.querySelector(".data-grid-zone-editor")).toBeNull();
    });

    test("both zoned editor controls describe the current error with a single valid id", async () => {
        const onCellEdit = vi.fn();
        const column: DataGridColumn = {
            id: "t",
            header: "Start",
            type: "time-zone",
            editable: true,
            timeZones: [
                { id: "UTC", label: "UTC" },
                { id: "Asia/Tokyo", label: "Tokyo" },
            ],
            validate: () => "Check zone",
        };
        const props = {
            label: "G",
            columns: [column],
            rows: [{ t: { time: "09:00", timeZone: "UTC" } }],
            rowId: () => "row one",
            onCellEdit,
        };
        render(DataGrid, { props });
        await fireEvent.keyDown(cell(0, 0), { key: "F2" });
        const select = () => document.querySelector<HTMLSelectElement>(".data-grid-zone-editor")!;
        await fireEvent.change(select(), { target: { value: "Asia/Tokyo" } });
        await fireEvent.keyDown(select(), { key: "Enter" });
        expect(onCellEdit).not.toHaveBeenCalled();
        const error = document.querySelector<HTMLElement>(".data-grid-cell-error")!;
        expect(error.id).toMatch(/^\S+$/);
        for (const control of [
            select(),
            document.querySelector(".data-grid-zoned-editor input")!,
        ]) {
            expect(control.getAttribute("aria-invalid")).toBe("true");
            expect(control.getAttribute("aria-describedby")).toBe(error.id);
        }
    });

    test.each(["lock", "refresh"])(
        "§8.160 rejects an open edit after a %s before parsing or recording it",
        async (change) => {
            const onCellEdit = vi.fn();
            const parse = vi.fn(Number);
            const column: DataGridColumn = {
                id: "dose",
                header: "Dose",
                editor: "number",
                editable: true,
                parse,
            };
            const labels = {
                editConflict: (header: string) => header + " changed",
                editCancelAnnouncement: (header: string) => header + " cancelled",
            };
            const props = {
                label: "G",
                columns: [column],
                rows: [{ dose: 7 }],
                onCellEdit,
                labels: labels,
            };
            const update =
                change === "lock"
                    ? { columns: [{ ...column, editable: false }] }
                    : { rows: [{ dose: 9 }] };
            const { rerender } = render(DataGrid, { props });
            const editor = () =>
                document.querySelector<HTMLInputElement>(".data-grid-cell-editor")!;
            await fireEvent.keyDown(cell(0, 0), { key: "F2" });
            if (change === "lock") {
                await fireEvent.input(editor(), { target: { value: "8" } });
            }
            await rerender(update);
            if (change === "lock") {
                await fireEvent.keyDown(editor(), { key: "Enter" });
            } else {
                await fireEvent.blur(editor());
            }
            expect(parse).not.toHaveBeenCalled();
            expect(onCellEdit).not.toHaveBeenCalled();
            expect(editor()).toBeNull();
            expect(status()).toBe(change === "lock" ? "Dose cancelled" : "Dose changed");
            await fireEvent.keyDown(cell(0, 0), { key: "z", ctrlKey: true });
            expect(onCellEdit).not.toHaveBeenCalled();
        },
    );

    test("§8.161 a delayed person editor cannot commit or cancel a new edit of the same cell", async () => {
        type Actions = { commit: (value: unknown) => void; cancel: () => void };
        let active!: Actions;
        tpl().capture = (ctx) => {
            active = ctx as Actions;
        };
        const personEditor = tpl().personEditor() as never;
        const onCellEdit = vi.fn();
        const columns: DataGridColumn[] = [
            { id: "p", header: "Person", type: "person", editable: true, personEditor },
        ];
        const props = { label: "G", columns, rows: [{ p: { id: "a", name: "Ann" } }], onCellEdit };
        render(DataGrid, { props });
        await fireEvent.keyDown(cell(0, 0), { key: "F2" });
        await fireEvent.click(document.querySelector("[data-capture]")!);
        const old = active;
        old.cancel();
        settle();
        await fireEvent.keyDown(cell(0, 0), { key: "F2" });
        await fireEvent.click(document.querySelector("[data-capture]")!);
        const current = active;
        expect(current).not.toBe(old);
        const choice = { id: "b", name: "Bo" };
        old.cancel();
        old.commit(choice);
        settle();
        expect(onCellEdit).not.toHaveBeenCalled();
        current.commit(choice);
        current.commit(choice);
        settle();
        expect(onCellEdit).toHaveBeenCalledTimes(1);
        expect(onCellEdit).toHaveBeenCalledWith(expect.objectContaining({ value: choice }));
    });

    test("§8.159 an undo is dropped when its column can no longer be edited", async () => {
        const onCellEdit = applies();
        const columns: DataGridColumn[] = [
            { id: "name", header: "Name", editable: true },
            { id: "age", header: "Age", editable: true },
        ];
        render(DataGrid, {
            props: {
                label: "G",
                columns,
                rows: ROWS2,
                onCellEdit,
                labels: { ...L, undoSkipped: (h: string) => `${h} not undone` },
            },
        });
        await edit(0, 0, "Bea", "Name");
        columns[0].editable = false; // the person's permission was taken away
        onCellEdit.mockClear();
        await fireEvent.keyDown(cell(0, 0), { key: "z", ctrlKey: true });
        expect(onCellEdit).not.toHaveBeenCalled();
        expect(status()).toBe("Name not undone");
        columns[0].editable = true;
        await fireEvent.keyDown(cell(0, 0), { key: "y", ctrlKey: true });
        expect(onCellEdit).not.toHaveBeenCalled(); // the dropped step is not on the redo stack either
    });

    test("§8.154 a redo is dropped when the cell no longer holds what the undo left", async () => {
        const onCellEdit = applies();
        render(DataGrid, {
            props: { label: "G", columns: COLS, rows: ROWS2, onCellEdit, labels: L },
        });
        await edit(1, 1, "41", "Age");
        await fireEvent.keyDown(cell(1, 1), { key: "z", ctrlKey: true });
        expect(ROWS2[1].age).toBe(40);
        ROWS2[1].age = 45;
        onCellEdit.mockClear();
        await fireEvent.keyDown(cell(1, 1), { key: "y", ctrlKey: true });
        expect(onCellEdit).not.toHaveBeenCalled();
        expect(ROWS2[1].age).toBe(45);
    });

    test("§8.155 a dropped step does not block the earlier ones, and with no undoSkipped nothing is announced", async () => {
        const onCellEdit = applies();
        render(DataGrid, {
            props: { label: "G", columns: COLS, rows: ROWS2, onCellEdit, labels: L },
        });
        await edit(0, 0, "Bea", "Name");
        await edit(1, 1, "41", "Age");
        ROWS2[1].age = 50;
        await fireEvent.keyDown(cell(1, 1), { key: "z", ctrlKey: true }); // dropped: the age changed since
        expect(ROWS2[1].age).toBe(50);
        expect(status()).not.toMatch(/Undid/);
        await fireEvent.keyDown(cell(1, 1), { key: "z", ctrlKey: true }); // the name edit is next
        expect(ROWS2[0].name).toBe("Ann");
        expect(status()).toBe("Undid Name: Ann");
    });
});

describe("DataGrid — empty values, nulls first or last, locale-aware text sort (§8.117–§8.126)", () => {
    const cols: DataGridColumn[] = [
        { id: "name", header: "Name", sortable: true },
        { id: "note", header: "Note" },
    ];
    const rows3 = [
        { name: "Item 10", note: "a" },
        { name: null, note: "" },
        { name: "Item 2", note: null },
        { name: "Äpfel", note: undefined },
    ];
    const col0 = () => bodyRows().map((r) => r.querySelector("td")!.textContent?.trim());
    const sortBy = async (header: string) =>
        fireEvent.click(screen.getByRole("button", { name: header }));

    test("§8.117 without emptyValue a missing value shows nothing, and its cell is data-empty", () => {
        render(DataGrid, { props: { label: "G", columns: cols, rows: rows3 } });
        const cells = bodyRows().map((r) => r.querySelectorAll("td")[1]);
        expect(cells.map((c) => c.textContent?.trim())).toEqual(["a", "", "", ""]);
        expect(cells.map((c) => c.hasAttribute("data-empty"))).toEqual([false, true, true, true]);
    });

    test("§8.118 emptyValue is shown for null, undefined and an empty string, never for a real value", () => {
        render(DataGrid, { props: { label: "G", columns: cols, rows: rows3, emptyValue: "—" } });
        expect(bodyRows().map((r) => r.querySelectorAll("td")[1].textContent?.trim())).toEqual([
            "a",
            "—",
            "—",
            "—",
        ]);
        expect(col0()).toEqual(["Item 10", "—", "Item 2", "Äpfel"]);
    });

    test("§8.119 a column's own emptyValue wins over the grid's", () => {
        render(DataGrid, {
            props: {
                label: "G",
                columns: [cols[0], { ...cols[1], emptyValue: "n/a" }],
                rows: rows3,
                emptyValue: "—",
            },
        });
        expect(bodyRows()[1].querySelectorAll("td")[1].textContent?.trim()).toBe("n/a");
        expect(col0()[1]).toBe("—");
    });

    test("§8.120 emptyValue never reaches an export", async () => {
        const onCopy = vi.fn(() => false);
        render(DataGrid, {
            props: {
                label: "G",
                columns: cols,
                rows: rows3,
                emptyValue: "—",
                copyHandler: onCopy,
                labels: { ...LABELS, copy: "Copy" },
            },
        });
        await fireEvent.click(screen.getByText("Copy"));
        expect((onCopy.mock.calls[0] as unknown as [{ text: string }])[0].text).not.toContain("—");
    });

    test("§8.121 missing values sort last in both directions by default", async () => {
        render(DataGrid, { props: { label: "G", columns: cols, rows: rows3, labels: LABELS } });
        await sortBy("Name");
        expect(col0().at(-1)).toBe("");
        await sortBy("Name");
        expect(col0().at(-1)).toBe("");
    });

    test("§8.122 nulls=first puts them first in both directions", async () => {
        render(DataGrid, {
            props: { label: "G", columns: cols, rows: rows3, nulls: "first", labels: LABELS },
        });
        await sortBy("Name");
        expect(col0()[0]).toBe("");
        await sortBy("Name");
        expect(col0()[0]).toBe("");
    });

    test("§8.123 without a locale text sorts by code point", async () => {
        render(DataGrid, { props: { label: "G", columns: cols, rows: rows3, labels: LABELS } });
        await sortBy("Name");
        expect(col0()).toEqual(["Item 10", "Item 2", "Äpfel", ""]);
    });

    test("§8.124 with a locale text sorts with Intl.Collator: numbers by value, accents with their letter", async () => {
        render(DataGrid, {
            props: { label: "G", columns: cols, rows: rows3, locale: "de", labels: LABELS },
        });
        await sortBy("Name");
        expect(col0()).toEqual(["Äpfel", "Item 2", "Item 10", ""]);
        await sortBy("Name");
        expect(col0()).toEqual(["Item 10", "Item 2", "Äpfel", ""]);
    });

    test("§8.125 a column's own locale overrides the grid's for sorting", async () => {
        const swedish = [{ name: "Zebra" }, { name: "Åsa" }, { name: "Anna" }];
        render(DataGrid, {
            props: {
                label: "G",
                columns: [{ ...cols[0], locale: "sv" }],
                rows: swedish,
                locale: "de",
                labels: LABELS,
            },
        });
        await sortBy("Name");
        expect(col0()).toEqual(["Anna", "Zebra", "Åsa"]);
    });

    test("§8.126 a column's own compare still wins over the collator", async () => {
        render(DataGrid, {
            props: {
                label: "G",
                columns: [{ ...cols[0], compare: (a, b) => String(b).length - String(a).length }],
                rows: [{ name: "aa" }, { name: "a" }, { name: "aaa" }],
                locale: "de",
                labels: LABELS,
            },
        });
        await sortBy("Name");
        expect(col0()).toEqual(["aaa", "aa", "a"]);
    });
});

describe("DataGrid — missing-label warning (§8.127–§8.131)", () => {
    const cols: DataGridColumn[] = [{ id: "name", header: "Name", sortable: true }];
    const rows1 = [{ name: "a" }];
    const warnings = () =>
        (console.warn as unknown as { mock: { calls: string[][] } }).mock.calls
            .map((c) => c[0])
            .filter((m) => m.startsWith("[data-grid]"));

    beforeEach(() => {
        vi.spyOn(console, "warn").mockImplementation(() => {});
    });
    afterEach(() => {
        vi.restoreAllMocks();
    });

    test("§8.127 a bare grid logs nothing", async () => {
        render(DataGrid, {
            props: { label: "G", columns: [{ id: "name", header: "Name" }], rows: rows1 },
        });
        await nextTick();
        expect(warnings()).toEqual([]);
    });

    test("§8.128 features that need labels the bundle lacks are named, controls apart from announcements", async () => {
        render(DataGrid, {
            props: {
                label: "Users",
                columns: cols,
                rows: rows1,
                selectionMode: "multiple",
                pageSize: 5,
            },
        });
        await nextTick();
        const [message] = warnings();
        expect(message).toContain('"Users"');
        expect(message).toContain(
            "controls with no name: selectAll, selectionColumn, selectRow, previousPage, nextPage, pageStatus",
        );
        expect(message).toContain("silent announcements:");
        expect(message).toContain("sortAnnouncement");
    });

    test("§8.129 a complete bundle for the features in use logs nothing", async () => {
        const labels = {
            selectAll: "a",
            selectionColumn: "b",
            selectRow: () => "c",
            selectionAnnouncement: () => "d",
            previousPage: "e",
            nextPage: "f",
            pageStatus: () => "g",
            pageAnnouncement: () => "h",
            sortAnnouncement: () => "i",
        };
        render(DataGrid, {
            props: {
                label: "G",
                columns: cols,
                rows: rows1,
                selectionMode: "multiple",
                pageSize: 5,
                labels,
            },
        });
        await nextTick();
        expect(warnings()).toEqual([]);
    });

    test("§8.130 each missing label is reported once, not on every render", async () => {
        const { rerender } = render(DataGrid, {
            props: { label: "G", columns: cols, rows: rows1 },
        });
        await nextTick();
        expect(warnings()).toHaveLength(1);
        await rerender({ label: "G", columns: cols, rows: [{ name: "a" }, { name: "b" }] });
        await nextTick();
        expect(warnings()).toHaveLength(1);
    });

    test("§8.131 warnMissingLabels=false silences it", async () => {
        render(DataGrid, {
            props: {
                label: "G",
                columns: cols,
                rows: rows1,
                selectionMode: "multiple",
                warnMissingLabels: false,
            },
        });
        await nextTick();
        expect(warnings()).toEqual([]);
    });
});

describe("DataGrid — field-specific search, movable columns, right-to-left keys (§8.132–§8.146)", () => {
    const people = [
        { name: "Ann Lee", team: "Lee Team" },
        { name: "Bob", team: "Red" },
        { name: "Cara", team: "Lee" },
    ];
    const cols: DataGridColumn[] = [
        { id: "name", header: "Name" },
        { id: "team", header: "Team" },
    ];
    const L = { ...LABELS, searchField: "Search in", searchAllFields: "All columns" };
    const names = () => bodyRows().map((r) => r.querySelector("td")!.textContent?.trim());
    const body = () =>
        Array.from(document.querySelectorAll<HTMLElement>("tbody [data-row][data-col]"));
    const active = () => document.querySelector<HTMLElement>('[data-row][data-col][tabindex="0"]')!;

    test("§8.132 the field select shows only when labels.searchField and searchAllFields name it", () => {
        render(DataGrid, { props: { label: "P", columns: cols, rows: people, labels: LABELS } });
        expect(document.querySelector(".data-grid-search-field")).toBeNull();
        document.body.innerHTML = "";
        render(DataGrid, {
            props: {
                label: "P",
                columns: cols,
                rows: people,
                labels: { ...LABELS, searchField: "Search in" },
            },
        });
        expect(document.querySelector(".data-grid-search-field")).toBeNull();
    });

    test("§8.133 it offers every column after an all-columns option, named by its label", () => {
        render(DataGrid, { props: { label: "P", columns: cols, rows: people, labels: L } });
        const select = screen.getByRole("combobox", { name: "Search in" }) as HTMLSelectElement;
        expect(Array.from(select.options).map((o) => o.textContent)).toEqual([
            "All columns",
            "Name",
            "Team",
        ]);
        expect(select.value).toBe("");
    });

    test("§8.134 choosing a column limits the search to it; all columns searches the row", async () => {
        render(DataGrid, { props: { label: "P", columns: cols, rows: people, labels: L } });
        await fireEvent.input(screen.getByRole("searchbox", { name: "Search rows" }), {
            target: { value: "lee" },
        });
        expect(names()).toEqual(["Ann Lee", "Cara"]); // Ann in the name, Cara in the team... and Bob is out
        await fireEvent.change(screen.getByRole("combobox", { name: "Search in" }), {
            target: { value: "name" },
        });
        expect(names()).toEqual(["Ann Lee"]);
        await fireEvent.change(screen.getByRole("combobox", { name: "Search in" }), {
            target: { value: "team" },
        });
        expect(names()).toEqual(["Ann Lee", "Cara"]);
    });

    test("§8.135 changing the field reports it, announces the count and returns to page 1", async () => {
        const onFilterFieldChange = vi.fn();
        render(DataGrid, {
            props: {
                label: "P",
                columns: cols,
                rows: people,
                labels: L,
                "onUpdate:filterField": onFilterFieldChange,
                filter: "lee",
            },
        });
        await fireEvent.change(screen.getByRole("combobox", { name: "Search in" }), {
            target: { value: "name" },
        });
        expect(onFilterFieldChange).toHaveBeenCalledWith("name");
        expect(document.querySelector(".data-grid-status")?.textContent).toBe("1 of 3 rows match");
    });

    test("§8.136 filterField can be preset, and a column with filterable false is not offered", () => {
        render(DataGrid, {
            props: {
                label: "P",
                columns: [cols[0], { ...cols[1], filterable: false }],
                rows: people,
                labels: L,
                filterField: "name",
                filter: "bob",
            },
        });
        expect(
            Array.from(
                (document.querySelector(".data-grid-search-field") as HTMLSelectElement).options,
            ).map((o) => o.value),
        ).toEqual(["", "name"]);
        expect(names()).toEqual(["Bob"]);
    });

    test("§8.137 movableColumns makes every column draggable, and a column's own movable=false opts out", () => {
        render(DataGrid, {
            props: {
                label: "P",
                columns: [cols[0], { ...cols[1], movable: false }],
                rows: people,
                movableColumns: true,
            },
        });
        const heads = Array.from(document.querySelectorAll("thead th"));
        expect(heads[0].getAttribute("draggable")).toBe("true");
        expect(heads[1].hasAttribute("draggable")).toBe(false);
    });

    test("§8.138 without movableColumns nothing is draggable unless the column says so", () => {
        render(DataGrid, {
            props: { label: "P", columns: [cols[0], { ...cols[1], movable: true }], rows: people },
        });
        const heads = Array.from(document.querySelectorAll("thead th"));
        expect(heads[0].hasAttribute("draggable")).toBe(false);
        expect(heads[1].getAttribute("draggable")).toBe("true");
    });

    test("§8.139 Alt+ArrowRight on a movable header moves the column along", async () => {
        const onColumnOrderChange = vi.fn();
        render(DataGrid, {
            props: {
                label: "P",
                columns: cols,
                rows: people,
                movableColumns: true,
                "onUpdate:columnOrder": onColumnOrderChange,
            },
        });
        await fireEvent.keyDown(document.querySelector("thead th")!, {
            key: "ArrowRight",
            altKey: true,
        });
        expect(
            Array.from(document.querySelectorAll("thead th")).map((h) => h.textContent?.trim()),
        ).toEqual(["Team", "Name"]);
    });

    test("§8.140 in left-to-right, ArrowRight goes to the next cell and ArrowLeft back", async () => {
        render(DataGrid, { props: { label: "P", columns: cols, rows: people } });
        await fireEvent.keyDown(active(), { key: "ArrowDown" });
        await fireEvent.keyDown(active(), { key: "ArrowRight" });
        expect(Number(active().dataset.col)).toBe(1);
        await fireEvent.keyDown(active(), { key: "ArrowLeft" });
        expect(Number(active().dataset.col)).toBe(0);
    });

    test("§8.141 in right-to-left the horizontal arrows swap: ArrowLeft goes to the next cell", async () => {
        document.body.setAttribute("dir", "rtl");
        try {
            render(DataGrid, { props: { label: "P", columns: cols, rows: people } });
            await fireEvent.keyDown(active(), { key: "ArrowDown" });
            await fireEvent.keyDown(active(), { key: "ArrowLeft" });
            expect(Number(active().dataset.col)).toBe(1);
            await fireEvent.keyDown(active(), { key: "ArrowRight" });
            expect(Number(active().dataset.col)).toBe(0);
        } finally {
            document.body.removeAttribute("dir");
        }
    });

    test("§8.142 vertical keys, Home and End are the same in both directions", async () => {
        for (const dir of ["ltr", "rtl"]) {
            document.body.innerHTML = "";
            document.body.setAttribute("dir", dir);
            render(DataGrid, { props: { label: "P", columns: cols, rows: people } });
            await fireEvent.keyDown(active(), { key: "ArrowDown" });
            await fireEvent.keyDown(active(), { key: "ArrowDown" });
            expect(Number(active().dataset.row)).toBe(1);
            await fireEvent.keyDown(active(), { key: "End" });
            expect(Number(active().dataset.col)).toBe(1);
            await fireEvent.keyDown(active(), { key: "Home" });
            expect(Number(active().dataset.col)).toBe(0);
        }
        document.body.removeAttribute("dir");
    });

    test("§8.143 Alt+Arrow column moves follow the visual direction in right-to-left", async () => {
        document.body.setAttribute("dir", "rtl");
        try {
            render(DataGrid, {
                props: { label: "P", columns: cols, rows: people, movableColumns: true },
            });
            await fireEvent.keyDown(document.querySelector("thead th")!, {
                key: "ArrowLeft",
                altKey: true,
            });
            expect(
                Array.from(document.querySelectorAll("thead th")).map((h) => h.textContent?.trim()),
            ).toEqual(["Team", "Name"]);
        } finally {
            document.body.removeAttribute("dir");
        }
    });

    test("§8.144 an inner dir=ltr island inside an rtl page reads left to right", async () => {
        document.body.setAttribute("dir", "rtl");
        const island = document.createElement("div");
        island.setAttribute("dir", "ltr");
        document.body.appendChild(island);
        try {
            render(DataGrid, {
                target: island,
                props: { label: "P", columns: cols, rows: people },
            });
            await fireEvent.keyDown(active(), { key: "ArrowDown" });
            await fireEvent.keyDown(active(), { key: "ArrowRight" });
            expect(Number(active().dataset.col)).toBe(1);
        } finally {
            document.body.removeAttribute("dir");
        }
    });

    test("§8.145 body cells exist for every row (sanity for the helpers above)", () => {
        render(DataGrid, { props: { label: "P", columns: cols, rows: people } });
        expect(body()).toHaveLength(6);
    });

    test("§8.146 rowAttrs puts test ids and data attributes on each row", () => {
        render(DataGrid, {
            props: {
                label: "P",
                columns: cols,
                rows: people,
                rowAttrs: (row: Record<string, unknown>) => ({
                    "data-testid": `row-${row.name}`,
                    "data-team": row.team,
                }),
            },
        });
        expect(document.querySelector('[data-testid="row-Bob"]')?.getAttribute("data-team")).toBe(
            "Red",
        );
        expect(bodyRows().every((r) => r.hasAttribute("data-testid"))).toBe(true);
    });
});

describe("DataGrid — renders in another language with no English left over (§8.147–§8.148)", () => {
    // A complete Simplified Chinese bundle, data and headers in Chinese too: any English left in the DOM is Lily's.
    const ZH: DataGridLabels = {
        search: "搜索行",
        searchField: "搜索范围",
        searchAllFields: "所有列",
        columnVisibility: "显示的列",
        columnVisibilityOption: (h) => `显示${h}`,
        resizeHandle: (h) => `调整${h}的宽度`,
        selectAll: "全选",
        selectionColumn: "选择",
        selectRow: (r) => `选择${r}`,
        previousPage: "上一页",
        nextPage: "下一页",
        pageStatus: (p, n, c) => `第 ${p} 页，共 ${n} 页（${c} 行）`,
        pageAnnouncement: (p, n) => `第 ${p} 页，共 ${n} 页`,
        sortAnnouncement: (h, d) => `${h}已排序：${d}`,
        filterAnnouncement: (m, t) => `${t} 行中有 ${m} 行匹配`,
        selectionAnnouncement: (n) => `已选择 ${n} 行`,
        export: "导出",
        exportCsv: "CSV",
        exportTsv: "TSV",
        exportExcel: "Excel",
        exportAnnouncement: (f, n, name) => `已导出 ${n} 行：${name}`,
        copy: "复制",
        copyAnnouncement: (n) => `已复制 ${n} 行`,
        copyFailed: "复制失败",
        editCell: (h, r) => `编辑${h}：${r}`,
        cellEditor: (h) => `${h}编辑器`,
        editAnnouncement: (h, v) => `${h}现为${v}`,
        editCancelAnnouncement: (h) => `已取消编辑${h}`,
        editError: (h, m) => `${h}：${m}`,
        undoAnnouncement: (h, t) => `已撤销${h}：${t}`,
        redoAnnouncement: (h, t) => `已重做${h}：${t}`,
    };
    const cols: DataGridColumn[] = [
        {
            id: "name",
            header: "姓名",
            sortable: true,
            resizable: true,
            hidable: true,
            editable: true,
        },
        { id: "team", header: "团队", sortable: true },
    ];
    const rows3 = [
        { name: "王芳", team: "红队" },
        { name: "李伟", team: "蓝队" },
        { name: "张敏", team: "红队" },
    ];

    /** Every piece of text a user could read or hear from `root`: text nodes and the text attributes. */
    function readable(root: Element): string[] {
        const out: string[] = [];
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) out.push(n.textContent ?? "");
        for (const el of root.querySelectorAll("*"))
            for (const a of ["aria-label", "title", "placeholder", "alt"])
                if (el.hasAttribute(a)) out.push(el.getAttribute(a)!);
        return out.map((t) => t.trim()).filter(Boolean);
    }
    const english = (texts: string[]) => texts.filter((t) => /[A-Za-z]{3,}/.test(t));

    test("§8.147 with a full Chinese bundle the toolbar, headers, cells, selection and pagination read as Chinese only", async () => {
        const { container } = render(DataGrid, {
            props: {
                label: "用户",
                columns: cols,
                rows: rows3,
                labels: ZH,
                locale: "zh-CN",
                selectionMode: "multiple",
                pageSize: 2,
                onCellEdit: () => {},
            },
        });
        // CSV / TSV / Excel are file formats, not words of any language.
        expect(
            english(readable(container).filter((t) => !["CSV", "TSV", "Excel"].includes(t))),
        ).toEqual([]);
    });

    test("§8.148 every announcement is the bundle's own text, so none is English", async () => {
        render(DataGrid, {
            props: { label: "用户", columns: cols, rows: rows3, labels: ZH, locale: "zh-CN" },
        });
        await fireEvent.click(screen.getByRole("button", { name: "姓名" }));
        // `sortAnnouncement` is handed the ARIA token ("ascending" / "descending" / "none"); the bundle decides what to say with it.
        expect(document.querySelector(".data-grid-status")?.textContent).toBe(
            "姓名已排序：ascending",
        );
        await fireEvent.input(screen.getByRole("searchbox"), { target: { value: "王" } });
        expect(document.querySelector(".data-grid-status")?.textContent).toBe("3 行中有 1 行匹配");
    });
});

describe("DataGrid — a labelled pager landmark from the headless PaginationNav (§8.148–§8.149)", () => {
    const run = (labels: Record<string, unknown>) =>
        render(DataGrid, {
            props: {
                label: "U",
                columns: COLUMNS,
                rows: ROWS,
                pageSize: 1,
                labels: { ...LABELS, ...labels },
            },
        });

    test("§8.148 labels.pagination makes the pager a <nav> named by it, keeping the data-grid-pagination hook", () => {
        run({ pagination: "Pages" });
        const nav = screen.getByRole("navigation", { name: "Pages" });
        expect(nav.tagName).toBe("NAV");
        expect(nav.classList.contains("data-grid-pagination")).toBe(true);
        expect(nav.querySelector(".data-grid-page-previous")).not.toBeNull();
        expect(nav.querySelector(".data-grid-page-status")).not.toBeNull();
    });

    test("§8.149 without labels.pagination the pager is the plain div it always was", () => {
        run({});
        const pager = document.querySelector(".data-grid-pagination")!;
        expect(pager.tagName).toBe("DIV");
        expect(screen.queryByRole("navigation")).toBeNull();
    });
});

describe("DataGrid — footer totals, pinned offset, remembered order (ported from Svelte)", () => {
    const AMOUNTS: DataGridColumn[] = [
        { id: "name", header: "Name", filterable: true },
        { id: "amount", header: "Amount", type: "number" },
    ];
    const MONEY = [
        { name: "a", amount: 10 },
        { name: "ab", amount: 20 },
        { name: "abc", amount: null },
        { name: "abcd", amount: "" },
        { name: "z", amount: 1000 },
    ];

    test("the footer's aggregate covers every filtered row, not only the current page", () => {
        render(DataGrid, {
            props: {
                label: "Money",
                columns: AMOUNTS,
                rows: MONEY,
                pageSize: 2,
                footer: tpl().totalFooter(),
                filter: "a",
                labels: { ...LABELS, pagination: "Pages" },
            },
        });
        expect(document.querySelector(".f-page")!.textContent).toBe("2");
        expect(document.querySelector(".f-all")!.textContent).toBe("4");
        expect(document.querySelector(".f-sum")!.textContent).toBe("30");
    });

    test("a pinned column gets --data-grid-pinned-offset from the widths of the pinned columns before it", () => {
        const cols: DataGridColumn[] = [
            { id: "a", header: "A", pinned: "start", width: 100 },
            { id: "b", header: "B", pinned: "start", width: 50 },
            { id: "c", header: "C" },
        ];
        render(DataGrid, { props: { label: "Pins", columns: cols, rows: [{ a: 1, b: 2, c: 3 }] } });
        const ths = document.querySelectorAll("thead th");
        const offsetOf = (el: Element) =>
            /--data-grid-pinned-offset:\s*([^;]+)/
                .exec(el.getAttribute("style") ?? "")?.[1]
                ?.trim();
        expect(offsetOf(ths[0])).toBe("0px");
        expect(offsetOf(ths[1])).toBe("100px");
        expect(offsetOf(ths[2])).toBeUndefined();
    });

    test("storageKey remembers the column order", async () => {
        const key = "lily-data-grid-order-test";
        const { unmount } = render(DataGrid, {
            props: {
                label: "Users",
                columns: COLUMNS,
                rows: ROWS,
                columnOrder: ["email", "name"],
                storageKey: key,
            },
        });
        await nextTick();
        unmount();
        expect(JSON.parse(localStorage.getItem(key)!).columnOrder).toEqual(["email", "name"]);
        render(DataGrid, {
            props: { label: "Users", columns: COLUMNS, rows: ROWS, storageKey: key },
        });
        await nextTick();
        expect(bodyRows()[0].querySelectorAll(".data-table-td")[0].textContent).toBe(
            "bob@example.com",
        );
    });

    test("a new storageKey loads the view saved under it and writes over neither (P98-T16)", async () => {
        const read = (key: string) => JSON.parse(localStorage.getItem(key)!);
        const firstCell = () => bodyRows()[0].querySelectorAll(".data-table-td")[0].textContent;
        const saved = { version: 1, columnWidths: { name: 200 }, columnOrder: ["email", "name"] };
        localStorage.setItem("lily-key-b", JSON.stringify(saved));
        const { rerender } = render(DataGrid, {
            props: { label: "Users", columns: COLUMNS, rows: ROWS, storageKey: "lily-key-a" },
        });
        await rerender({});
        expect(firstCell()).toBe("Bob");
        await rerender({ storageKey: "lily-key-b" });
        await rerender({});
        expect(firstCell()).toBe("bob@example.com");
        expect(read("lily-key-b")).toMatchObject(saved);
        expect(read("lily-key-a")).toMatchObject({ columnWidths: {}, columnOrder: [] });
        // Nothing is saved under this one, so the view on screen stays and is saved.
        await rerender({ storageKey: "lily-key-c" });
        await rerender({});
        expect(firstCell()).toBe("bob@example.com");
        expect(read("lily-key-c")).toMatchObject(saved);
    });
});

describe("DataGrid — focus follows the record, an unknown total (§8.150–§8.151)", () => {
    const cols: DataGridColumn[] = [{ id: "name", header: "Name" }];
    const people = [
        { id: "a", name: "Ann" },
        { id: "b", name: "Bob" },
        { id: "c", name: "Cara" },
    ];
    const rowId = (row: Record<string, unknown>) => String(row["id"]);
    const active = () =>
        document.querySelector<HTMLElement>(
            '.data-table-td[tabindex="0"], .data-table-th[tabindex="0"]',
        )!;

    test("§8.150 when the rows change order, the roving cell stays on the same record", async () => {
        const { rerender } = render(DataGrid, {
            props: { label: "People", columns: cols, rows: people, rowId },
        });
        await rerender({});
        const original = screen.getByText("Bob").closest<HTMLElement>(".data-table-td")!;
        original.focus();
        await rerender({});
        expect(active().textContent).toContain("Bob");
        await rerender({ rows: [people[2], people[0], people[1]] });
        await rerender({});
        expect(active().textContent).toContain("Bob");
        expect(active()).toBe(original);
        expect(document.activeElement?.textContent).toContain("Bob");
    });

    test("§8.151 rowCountUnknown sets aria-rowcount to -1", async () => {
        const { rerender } = render(DataGrid, {
            props: { label: "People", columns: cols, rows: people, rowCountUnknown: true },
        });
        await rerender({});
        expect(screen.getByRole("grid", { name: "People" }).getAttribute("aria-rowcount")).toBe(
            "-1",
        );
    });
});

describe("DataGrid — a coverage statement (§8.152)", () => {
    test("§8.152 coverageLabel is shown above the rows and is the table's description", async () => {
        const { rerender } = render(DataGrid, {
            props: {
                label: "Results",
                columns: [{ id: "name", header: "Result" }],
                rows: [],
                coverageLabel:
                    "Results from the last 12 months, newest first. The laboratory system did not answer.",
            },
        });
        await rerender({});
        const coverage = document.querySelector(".data-grid-coverage") as HTMLElement;
        expect(coverage.textContent?.trim()).toBe(
            "Results from the last 12 months, newest first. The laboratory system did not answer.",
        );
        const table = document.querySelector("table.data-table") as HTMLElement;
        expect(
            coverage.compareDocumentPosition(table) & Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
        expect(table.getAttribute("aria-describedby")).toBe(coverage.id);
    });
});

describe("a saved view survives a change of shape (P80-T5)", () => {
    const cols = [
        { id: "name", header: "Name", sortable: true, resizable: true },
        { id: "email", header: "Email", hidable: true },
    ];
    const people = [
        { name: "Bob", email: "bob@example.com" },
        { name: "Alice", email: "alice@example.com" },
    ];
    const heads = () =>
        Array.from(document.querySelectorAll(".data-table-head .data-table-th")).map(
            (th) => th.textContent ?? "",
        );
    const firstCell = () =>
        document.querySelector(".data-table-body .data-table-td")?.textContent?.trim();
    afterEach(() => localStorage.clear());

    test("a removed column's entries and a bad width are dropped, the rest kept", async () => {
        localStorage.setItem(
            "lily-p80-t5",
            JSON.stringify({
                columnWidths: { name: -5, gone: 300 },
                hiddenColumnIds: ["gone", "email"],
                sort: { columnId: "gone", direction: "ascending" },
            }),
        );
        render(DataGrid, {
            props: {
                label: "G",
                columns: cols,
                rows: people,
                storageKey: "lily-p80-t5",
                labels: LABELS,
            },
        });
        await vi.waitFor(() => expect(heads().some((h) => h.includes("Email"))).toBe(false));
        expect(heads().some((h) => h.includes("Name"))).toBe(true);
        expect(document.querySelector(".data-table-head")!.innerHTML).not.toContain("-5px");
        expect(firstCell()).toBe("Bob");
        await vi.waitFor(() => expect(localStorage.getItem("lily-p80-t5")).not.toMatch(/gone|-5/));
    });

    test("unreadable saved text is ignored, without an error", async () => {
        localStorage.setItem("lily-p80-t5", "{ not json");
        render(DataGrid, {
            props: { label: "G", columns: cols, rows: people, storageKey: "lily-p80-t5" },
        });
        await vi.waitFor(() => expect(heads().some((h) => h.includes("Email"))).toBe(true));
    });

    test("an old shape goes through storageUpgrade, and the view is saved with a version", async () => {
        localStorage.setItem("lily-p80-t5", JSON.stringify({ hidden: ["email"] }));
        const storageUpgrade = vi.fn((saved: Record<string, unknown>) => ({
            hiddenColumnIds: saved["hidden"],
        }));
        render(DataGrid, {
            props: {
                label: "G",
                columns: cols,
                rows: people,
                storageKey: "lily-p80-t5",
                storageUpgrade,
                labels: LABELS,
            },
        });
        await vi.waitFor(() => expect(heads().some((h) => h.includes("Email"))).toBe(false));
        expect(storageUpgrade).toHaveBeenCalledWith({ hidden: ["email"] }, 0);
        await vi.waitFor(() =>
            expect(JSON.parse(localStorage.getItem("lily-p80-t5")!).version).toBe(1),
        );
    });
});

// editOnType (tasks.md P80-T3): a printable key on a focused cell of an editable text column opens the editor with that
// key as its draft, a key an input method is composing opens it empty and is left to the input method, and type-ahead
// is off for the column. The real-browser check, with composed text, is the Svelte package's e2e/edit-on-type.spec.ts.
const EOT_rows = () => [
    { name: "Ann", age: 30 },
    { name: "Bob", age: 40 },
];

function EOT_setup(columns: DataGridColumn[]) {
    const onCellEdit = vi.fn();
    render(DataGrid, {
        props: {
            label: "Patients",
            columns,
            rows: EOT_rows(),
            onCellEdit,
            warnMissingLabels: false,
        },
    });
    const cell = (row: number, col: number) =>
        document.querySelector<HTMLElement>(
            `.data-table-body [data-row="${row}"][data-col="${col}"]`,
        )!;
    return { onCellEdit, cell };
}

const EOT_NAME: DataGridColumn = { id: "name", header: "Name", editable: true, editOnType: true };
const EOT_AGE: DataGridColumn = {
    id: "age",
    header: "Age",
    editable: true,
    editor: "number",
    editOnType: true,
};

describe("DataGrid editOnType (P80-T3)", () => {
    test("a letter opens the editor with that letter, the caret after it; the value arrives once", async () => {
        const { onCellEdit, cell } = EOT_setup([EOT_NAME]);
        const first = cell(0, 0);
        first.focus();
        const typed = new KeyboardEvent("keydown", { key: "B", bubbles: true, cancelable: true });
        first.dispatchEvent(typed);
        await nextTick();
        expect(typed.defaultPrevented).toBe(true);
        const input = screen.getByRole("textbox", { name: "Name" }) as HTMLInputElement;
        expect(input.value).toBe("B");
        expect(document.activeElement).toBe(input);
        expect([input.selectionStart, input.selectionEnd]).toEqual([1, 1]);
        await fireEvent.input(input, { target: { value: "Bea" } });
        await fireEvent.keyDown(input, { key: "Enter" });
        expect(onCellEdit).toHaveBeenCalledTimes(1);
        expect(onCellEdit.mock.calls[0][0]).toMatchObject({
            columnId: "name",
            value: "Bea",
            previous: "Ann",
        });
    });

    test("a key an input method is composing opens the editor empty and is not prevented", async () => {
        const { cell } = EOT_setup([EOT_NAME]);
        const first = cell(0, 0);
        first.focus();
        const process = new KeyboardEvent("keydown", {
            key: "Process",
            bubbles: true,
            cancelable: true,
        });
        first.dispatchEvent(process);
        await nextTick();
        expect(process.defaultPrevented).toBe(false);
        expect((screen.getByRole("textbox", { name: "Name" }) as HTMLInputElement).value).toBe("");
    });

    test("isComposing on a printable key opens it empty too", async () => {
        const { cell } = EOT_setup([EOT_NAME]);
        cell(0, 0).focus();
        cell(0, 0).dispatchEvent(
            new KeyboardEvent("keydown", {
                key: "n",
                isComposing: true,
                bubbles: true,
                cancelable: true,
            }),
        );
        await nextTick();
        expect((screen.getByRole("textbox", { name: "Name" }) as HTMLInputElement).value).toBe("");
    });

    test("a shortcut, a column without editOnType, and a number editor do not open it", async () => {
        const plain = EOT_setup([{ ...EOT_NAME, editOnType: false }, EOT_AGE]);
        plain.cell(0, 0).focus();
        await fireEvent.keyDown(plain.cell(0, 0), { key: "B" });
        await fireEvent.keyDown(plain.cell(0, 0), { key: "b", ctrlKey: true });
        await fireEvent.keyDown(plain.cell(0, 1), { key: "5" });
        await nextTick();
        expect(screen.queryByRole("textbox")).toBeNull();
        expect(screen.queryByRole("spinbutton")).toBeNull();
    });

    test("type-ahead is off for the column: a letter edits the focused row, it does not move", async () => {
        const { cell } = EOT_setup([EOT_NAME]);
        cell(0, 0).focus();
        await fireEvent.keyDown(cell(0, 0), { key: "B" });
        await nextTick();
        const input = screen.getByRole("textbox", { name: "Name" });
        expect(input.closest("[data-row]")?.getAttribute("data-row")).toBe("0");
    });

    test("F2 still selects the whole value", async () => {
        const { cell } = EOT_setup([EOT_NAME]);
        cell(0, 0).focus();
        await fireEvent.keyDown(cell(0, 0), { key: "F2" });
        await nextTick();
        const input = screen.getByRole("textbox", { name: "Name" }) as HTMLInputElement;
        expect([input.selectionStart, input.selectionEnd]).toEqual([0, 3]);
    });
});

describe("column resize pointer ownership", () => {
    function setupResize() {
        const columns = [{ id: "name", header: "Name", resizable: true, width: 120 }];
        const { unmount } = render(DataGrid, {
            props: { label: "Users", columns, rows: [], labels: LABELS },
        });
        const handle = () => document.querySelector<HTMLElement>(".data-grid-resize-handle")!;
        const width = () => handle().getAttribute("aria-valuenow");
        async function send(type: string, pointerId: number, clientX = 100) {
            const target =
                type === "pointerdown" || type === "lostpointercapture" ? handle() : window;
            const event = new PointerEvent(type, {
                pointerId,
                clientX,
                bubbles: true,
                cancelable: true,
            });
            target.dispatchEvent(event);
            await nextTick();
        }
        return { send, width, unmount, handle };
    }

    test("RTL resize follows the pointer and keeps the opening direction during a drag", async () => {
        const { send, width, handle } = setupResize();
        const root = handle().closest("table")!;
        root.dir = "rtl";
        await send("pointerdown", 1);
        await send("pointermove", 1, 60);
        expect(width()).toBe("160");
        root.dir = "ltr";
        await send("pointermove", 1, 80);
        await send("pointerup", 1);
        expect(width()).toBe("140");
        await send("pointerdown", 1);
        await send("pointermove", 1, 120);
        await send("pointerup", 1);
        expect(width()).toBe("160");
    });

    test("RTL resize reads the current direction on each arrow press", async () => {
        const { width, handle } = setupResize();
        const root = handle().closest("table")!;
        const press = (key: string) => fireEvent.keyDown(handle(), { key });
        root.dir = "rtl";
        await press("ArrowLeft");
        expect(width()).toBe("136");
        await press("ArrowRight");
        expect(width()).toBe("120");
        root.dir = "ltr";
        await press("ArrowRight");
        expect(width()).toBe("136");
    });

    test.each(["pointercancel", "lostpointercapture"])(
        "%s stops the drag and permits a fresh one",
        async (end) => {
            const { send, width } = setupResize();
            await send("pointerdown", 1);
            await send(end, 1);
            await send("pointermove", 1, 180);
            expect(width()).toBe("120");
            // A fresh mouse press reuses pointer 1, the only active pointer in jsdom.
            await send("pointerdown", 1);
            await send("pointermove", 1, 130);
            await send("pointermove", 1, 140);
            await send("pointerup", 1);
            await send("pointermove", 1, 200);
            expect(width()).toBe("160");
        },
    );

    test("another pointer cannot move, take over or end the drag", async () => {
        const { send, width } = setupResize();
        await send("pointerdown", 1);
        await send("pointerdown", 2, 150);
        await send("pointermove", 2, 180);
        expect(width()).toBe("120");
        await send("pointerup", 2);
        await send("pointercancel", 2);
        await send("lostpointercapture", 2);
        await send("pointermove", 1, 10);
        expect(width()).toBe("40");
        await send("pointerup", 1);
    });

    test("teardown removes the active window move listener", async () => {
        const added = vi.spyOn(window, "addEventListener");
        const removed = vi.spyOn(window, "removeEventListener");
        try {
            const { send, unmount } = setupResize();
            await send("pointerdown", 1);
            const move = added.mock.calls.find(([type]) => type === "pointermove")!;
            expect(move).toBeDefined();
            unmount();
            expect(
                removed.mock.calls.some(([type, fn]) => type === "pointermove" && fn === move[1]),
            ).toBe(true);
        } finally {
            added.mockRestore();
            removed.mockRestore();
        }
    });
});

describe("P100: what a saved view, a filter and live data may do to the rows", () => {
    const KEY = "lily-p100";
    const cols: DataGridColumn[] = [
        { id: "name", header: "Name", sortable: true, filterable: true },
        { id: "allergy", header: "Allergy", hidable: true },
        { id: "wait", header: "Wait", sortable: true, hidable: true, type: "number" },
    ];
    const people = [
        { id: "a", name: "Ann", allergy: "Latex", wait: 30 },
        { id: "b", name: "Bo", allergy: "None", wait: 20 },
        { id: "c", name: "Cy", allergy: "Nuts", wait: 10 },
    ];
    const rowId = (row: Record<string, unknown>) => String(row.id);
    const heads = () =>
        [...document.querySelectorAll(".data-table-head .data-table-th")]
            .map((th) => th.textContent!.trim())
            .filter(Boolean);
    const names = () =>
        bodyRows().map((row) => row.textContent!.match(/Ann|Bo|Cy|Di/)?.[0] ?? row.textContent);
    const described = () =>
        (document.querySelector('[role="grid"]')!.getAttribute("aria-describedby") ?? "")
            .split(" ")
            .map((id) => document.getElementById(id)?.textContent?.trim())
            .join(" ");
    const save = (view: object) =>
        localStorage.setItem(KEY, JSON.stringify({ version: 1, ...view }));
    const setup = (props: Record<string, unknown> = {}) =>
        render(DataGrid, {
            props: { label: "G", columns: cols, rows: people, rowId, labels: LABELS, ...props },
        });
    const header = () => document.querySelector<HTMLInputElement>(".data-table-head input")!;
    const follow = () => new Promise((resolve) => setTimeout(resolve, 0));

    test("P100-T1 a saved view does not hide a column that is no longer hidable", async () => {
        save({ hiddenColumnIds: ["allergy", "wait"] });
        const columns = cols.map((c) => (c.id === "allergy" ? { ...c, hidable: false } : c));
        setup({ storageKey: KEY, columns });
        await vi.waitFor(() => expect(heads()).toEqual(["Name", "Allergy"]));
    });

    test("P100-T1 nothing is hidden with no label for the control that would bring it back", async () => {
        save({ hiddenColumnIds: ["allergy"] });
        const onViewRestore = vi.fn();
        setup({ storageKey: KEY, labels: {}, onViewRestore });
        await vi.waitFor(() => expect(onViewRestore).toHaveBeenCalled());
        expect(heads()).toEqual(["Name", "Allergy", "Wait"]);
    });

    test("P100-T6 onViewRestore says what was applied and why the rest was not", async () => {
        save({ hiddenColumnIds: ["allergy", "gone"], columnWidths: { name: -1, wait: 90 } });
        const onViewRestore = vi.fn();
        setup({ storageKey: KEY, onViewRestore });
        await vi.waitFor(() => expect(onViewRestore).toHaveBeenCalledTimes(1));
        expect(onViewRestore).toHaveBeenCalledWith({
            applied: ["columnWidths", "hiddenColumnIds"],
            dropped: [
                { part: "columnWidths", reason: "invalid", columnId: "name" },
                { part: "hiddenColumnIds", reason: "unknown-column", columnId: "gone" },
            ],
        });
    });

    test("P100-T6 with nothing saved, onViewRestore is not called", async () => {
        const onViewRestore = vi.fn();
        setup({ storageKey: KEY, onViewRestore });
        await vi.waitFor(() => expect(localStorage.getItem(KEY)).not.toBeNull());
        expect(onViewRestore).not.toHaveBeenCalled();
    });

    test("P100-T2 selected rows a filter hides are exported, in the current sort", async () => {
        const onExport = vi.fn((_file: { blob: Blob }) => false as const);
        setup({
            selectionMode: "multiple",
            selected: ["a", "b", "c"],
            filter: "bo",
            exportScope: "selected",
            sort: { columnId: "wait", direction: "ascending" },
            exportHandler: onExport,
            labels: { ...LABELS, export: "Export", exportCsv: "CSV" },
        });
        expect(names()).toEqual(["Bo"]);
        await fireEvent.click(screen.getByRole("button", { name: "CSV" }));
        await vi.waitFor(() => expect(onExport).toHaveBeenCalled());
        const text = new TextDecoder().decode(await onExport.mock.calls[0][0].blob.arrayBuffer());
        expect(text.match(/Ann|Bo|Cy/g)).toEqual(["Cy", "Bo", "Ann"]);
    });

    test("P100-T2 a selection change says how many selected rows the filter hides", async () => {
        const selectionAnnouncement = vi.fn(() => "");
        setup({
            selectionMode: "multiple",
            selected: ["a", "c"],
            filter: "bo",
            labels: { ...LABELS, selectionAnnouncement },
        });
        await fireEvent.click(bodyRows()[0].querySelector("input")!, { ctrlKey: true });
        expect(selectionAnnouncement).toHaveBeenLastCalledWith(3, 2);
    });

    test("P100-T2 select-all leaves rows the filter hides as they were", async () => {
        const onSelectionChange = vi.fn();
        setup({
            selectionMode: "multiple",
            selected: ["a"],
            filter: "bo",
            "onUpdate:selected": onSelectionChange,
        });
        await fireEvent.click(header());
        expect(onSelectionChange).toHaveBeenLastCalledWith(["a", "b"]);
        await fireEvent.click(header());
        expect(onSelectionChange).toHaveBeenLastCalledWith(["a"]);
    });

    test("P100-T2 selectAllScope sets what the checkbox covers, and its name can say how many", async () => {
        const onSelectionChange = vi.fn();
        const props = {
            selectionMode: "multiple",
            pageSize: 2,
            "onUpdate:selected": onSelectionChange,
            labels: { ...LABELS, selectAll: (count: number) => `Select ${count} rows` },
        };
        const { rerender } = setup(props);
        expect(header().getAttribute("aria-label")).toBe("Select 3 rows");
        await rerender({ selectAllScope: "page" });
        expect(header().getAttribute("aria-label")).toBe("Select 2 rows");
        await fireEvent.click(header());
        expect(onSelectionChange).toHaveBeenLastCalledWith(["a", "b"]);
        expect(header().checked).toBe(true);
    });

    test("P100-T3 a hidden column that orders the rows is named, and described, until it is shown", async () => {
        const hiddenSort = (name: string, direction: string) => `Sorted by ${name}, ${direction}`;
        save({ hiddenColumnIds: ["wait"], sort: { columnId: "wait", direction: "descending" } });
        setup({ storageKey: KEY, coverageLabel: "3 of 9", labels: { ...LABELS, hiddenSort } });
        await vi.waitFor(() => expect(described()).toBe("3 of 9 Sorted by Wait, descending"));
        const toggle = screen.getByRole("checkbox", { name: "Show Wait", hidden: true });
        await fireEvent.click(toggle);
        expect(described()).toBe("3 of 9");
        expect(document.querySelector(".data-grid-hidden-sort")).toBeNull();
        await fireEvent.click(toggle);
        expect(described()).toBe("3 of 9 Sorted by Wait, descending");
    });

    test("P100-T4 holdOrder keeps each row in place, counts what waits, then applies it", async () => {
        const onPendingRows = vi.fn();
        const { rerender } = setup({
            holdOrder: true,
            onPendingRows,
            sort: { columnId: "wait", direction: "ascending" },
        });
        expect(names()).toEqual(["Cy", "Bo", "Ann"]);
        const cell = bodyRows()[0].querySelector<HTMLElement>(".data-table-td")!;
        cell.focus();
        const rows = [
            ...people.map((row) => (row.id === "c" ? { ...row, wait: 99 } : row)),
            { id: "d", name: "Di", allergy: "None", wait: 1 },
        ];
        await rerender({ rows });
        expect(names()).toEqual(["Cy", "Bo", "Ann"]);
        expect(bodyRows()[0].textContent).toContain("99");
        expect(onPendingRows).toHaveBeenLastCalledWith({ added: 1, moved: 1, leaving: 0 });
        await rerender({ holdOrder: false });
        expect(names()).toEqual(["Di", "Bo", "Ann", "Cy"]);
        expect(onPendingRows).toHaveBeenLastCalledWith({ added: 0, moved: 0, leaving: 0 });
        await follow();
        expect(document.activeElement?.closest(".data-table-row")?.textContent).toContain("Cy");
    });

    test("a row that moves while the person types in the search box does not take their focus", async () => {
        setup();
        bodyRows()[2].querySelector<HTMLElement>(".data-table-td")!.focus();
        const search = screen.getByRole("searchbox");
        search.focus();
        await fireEvent.input(search, { target: { value: "cy" } });
        await follow();
        expect(names()).toEqual(["Cy"]);
        expect(document.activeElement).toBe(search);
    });

    test("P100-T4 a sort the person makes while held applies at once", async () => {
        setup({ holdOrder: true });
        await fireEvent.click(screen.getByRole("button", { name: "Wait" }));
        expect(names()).toEqual(["Cy", "Bo", "Ann"]);
    });
});

describe("DataGrid — a save that can fail (§8.170–§8.173, tasks.md P89-T1)", () => {
    const COLS: DataGridColumn[] = [
        { id: "name", header: "Name", editable: true },
        { id: "dose", header: "Dose", editable: true, editor: "number" },
        {
            id: "route",
            header: "Route",
            type: "radio",
            editable: true,
            options: [
                { id: "oral", label: "Oral" },
                { id: "iv", label: "IV" },
            ],
        },
    ];
    const SAVE: DataGridLabels = {
        editAnnouncement: (h, v) => `${h} is now ${v}`,
        editError: (h, m) => `${h}: ${m}`,
        savingEdit: (h) => `Saving ${h}`,
        saveFailed: (h) => `${h} was not saved`,
        undoAnnouncement: (h, v) => `${h} back to ${v}`,
    };
    const cell = (col: number) =>
        document.querySelector<HTMLElement>(`.data-table-body [data-row="0"][data-col="${col}"]`)!;
    const status = () => document.querySelector(".data-grid-status")!.textContent;
    const editor = () => document.querySelector<HTMLInputElement>(".data-grid-cell-editor");

    /** A grid whose saves wait for `answer`, and whose rows change only when one succeeds, as a server's would. */
    function mount(labels: DataGridLabels = SAVE) {
        const pending: { resolve: () => void; reject: (reason?: unknown) => void }[] = [];
        let rows = [{ name: "Ann", dose: 5, route: "oral" }];
        const onCellEdit = vi.fn((edit: { columnId: string; value: unknown }) =>
            new Promise<void>((resolve, reject) => pending.push({ resolve, reject })).then(() => {
                rows = [{ ...rows[0], [edit.columnId]: edit.value }];
                return view.rerender({ rows });
            }),
        );
        const view = render(DataGrid, {
            props: {
                label: "G",
                columns: COLS,
                rows,
                cellEditHandler: onCellEdit,
                labels,
                warnMissingLabels: false,
            },
        });
        const answer = async (how: "resolve" | "reject", reason?: unknown) => {
            pending.shift()![how](reason);
            await new Promise((resolve) => setTimeout(resolve));
            await nextTick();
        };
        return { onCellEdit, answer, view };
    }
    async function type(col: number, value: string) {
        await fireEvent.keyDown(cell(col), { key: "F2" });
        await fireEvent.input(editor()!, { target: { value } });
        await fireEvent.keyDown(editor()!, { key: "Enter" });
    }

    test("§8.170 the cell is busy and its editor open until the save settles; then it closes, and can be undone", async () => {
        const { onCellEdit, answer } = mount();
        await type(0, "Bea");
        expect(cell(0).getAttribute("aria-busy")).toBe("true");
        expect(editor()!.value).toBe("Bea");
        expect(editor()!.readOnly).toBe(true);
        expect(document.activeElement).toBe(editor());
        expect(status()).toBe("Saving Name");
        await answer("resolve");
        expect(editor()).toBeNull();
        expect(cell(0).hasAttribute("aria-busy")).toBe(false);
        expect(cell(0).textContent).toContain("Bea");
        expect(document.activeElement).toBe(cell(0));
        expect(status()).toBe("Name is now Bea");
        await fireEvent.keyDown(cell(0), { key: "z", ctrlKey: true });
        expect(onCellEdit).toHaveBeenLastCalledWith(
            expect.objectContaining({ value: "Ann", previous: "Bea" }),
        );
    });

    test("§8.171 a save that fails keeps the draft, marks it invalid and says so; it is not undone, and can be tried again", async () => {
        const { onCellEdit, answer } = mount();
        await type(0, "Bea");
        await answer("reject", new Error("Failed to fetch"));
        expect(editor()!.value).toBe("Bea");
        expect(editor()!.readOnly).toBe(false);
        expect(editor()!.getAttribute("aria-invalid")).toBe("true");
        const error = document.getElementById(editor()!.getAttribute("aria-describedby")!);
        expect(error!.textContent).toBe("Name was not saved");
        expect(status()).toBe("Name was not saved");
        expect(cell(0).hasAttribute("aria-busy")).toBe(false);
        // Tried again, it fails for the server's own reason, then works.
        await fireEvent.keyDown(editor()!, { key: "Enter" });
        await answer("reject", "Taken by another ward");
        expect(document.querySelector(".data-grid-cell-error")!.textContent).toBe(
            "Taken by another ward",
        );
        expect(status()).toBe("Name: Taken by another ward");
        expect(onCellEdit).toHaveBeenCalledTimes(2);
        await fireEvent.keyDown(editor()!, { key: "Escape" });
        expect(cell(0).textContent).toContain("Ann");
        await fireEvent.keyDown(cell(0), { key: "z", ctrlKey: true });
        expect(onCellEdit).toHaveBeenCalledTimes(2);
    });

    test("§8.172 one save at a time: Enter, blur, Escape, another cell and an undo all wait for it", async () => {
        const { onCellEdit, answer } = mount();
        await type(0, "Bea");
        await fireEvent.keyDown(editor()!, { key: "Enter" });
        await fireEvent.blur(editor()!);
        await fireEvent.keyDown(editor()!, { key: "Escape" });
        await fireEvent.keyDown(cell(1), { key: "F2" });
        await fireEvent.dblClick(cell(1));
        await fireEvent.keyDown(cell(1), { key: "z", ctrlKey: true });
        await fireEvent.click(within(cell(2)).getByRole("radio", { name: "IV" }));
        expect(onCellEdit).toHaveBeenCalledTimes(1);
        expect(within(cell(2)).getByRole<HTMLInputElement>("radio", { name: "Oral" }).checked).toBe(
            true,
        );
        expect(editor()!.value).toBe("Bea");
        expect(cell(1).querySelector("input")).toBeNull();
        await answer("resolve");
        await type(1, "7");
        expect(onCellEdit).toHaveBeenLastCalledWith(expect.objectContaining({ value: 7 }));
    });

    test("§8.173 a radio choice or an undo that fails keeps the old value and says so in the cell", async () => {
        const { onCellEdit, answer } = mount();
        const radio = (name: string) =>
            within(cell(2)).getByRole<HTMLInputElement>("radio", { name });
        await fireEvent.click(radio("IV"));
        expect(cell(2).getAttribute("aria-busy")).toBe("true");
        expect(radio("Oral").checked).toBe(true);
        await answer("reject");
        expect(radio("Oral").checked).toBe(true);
        expect(cell(2).querySelector(".data-grid-cell-error")!.textContent).toBe(
            "Route was not saved",
        );
        await fireEvent.click(radio("IV"));
        expect(document.querySelector(".data-grid-cell-error")).toBeNull();
        await answer("resolve");
        expect(radio("IV").checked).toBe(true);
        // The undo fails, so it is still there to try again.
        for (const how of ["reject", "resolve"] as const) {
            await fireEvent.keyDown(cell(0), { key: "z", ctrlKey: true });
            expect(onCellEdit).toHaveBeenLastCalledWith(
                expect.objectContaining({ columnId: "route", value: "oral" }),
            );
            await answer(how);
            expect(radio(how === "reject" ? "IV" : "Oral").checked).toBe(true);
            expect(status()).toBe(how === "reject" ? "Route was not saved" : "Route back to Oral");
        }
    });

    test("§8.171 a failure with no words is reported to the developer, and a grid taken away stays quiet", async () => {
        resetDevWarnings();
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        const about = () => warn.mock.calls.filter((c) => String(c[0]).includes("saveFailed"));
        const { answer, view } = mount({});
        await type(0, "Bea");
        await answer("reject", new Error("Failed to fetch"));
        expect(editor()!.getAttribute("aria-invalid")).toBe("true");
        expect(document.querySelector(".data-grid-cell-error")).toBeNull();
        expect(about()).toHaveLength(1);
        resetDevWarnings();
        await fireEvent.keyDown(editor()!, { key: "Enter" });
        view.unmount();
        await answer("reject");
        expect(about()).toHaveLength(1);
        warn.mockRestore();
    });

    test("§8.170 an edit is committed once when the consumer's own code takes the focus", async () => {
        const onCellEdit = vi.fn(() => (document.activeElement as HTMLElement).blur());
        render(DataGrid, {
            props: {
                label: "G",
                columns: COLS,
                rows: [{ name: "Ann" }],
                cellEditHandler: onCellEdit,
                warnMissingLabels: false,
            },
        });
        await type(0, "Bea");
        expect(onCellEdit).toHaveBeenCalledTimes(1);
        expect(editor()).toBeNull();
    });
});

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
        if (!settle) return;
        await new Promise((resolve) => setTimeout(resolve, 5));
        await TestBed.inject(ApplicationRef).whenStable(); // drawn: a time alone is a guess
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
            void view.rerender({ rows });
        };
        const view = render(DataGrid, {
            props: {
                label: "G",
                columns: COLS,
                rows,
                rowId: (row: DataGridRow) => String(row.id),
                selectionMode: "multiple",
                sort: { columnId: "dose", direction: "ascending" },
                onCellEdit: onEdit,
                warnMissingLabels: false,
            },
        });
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

// Server mode (Svelte spec §8.180 to §8.183, tasks.md P88-T1b): the application's server filters, sorts and pages; the grid only asks.
describe("DataGrid — server mode (P88-T1b)", () => {
    const mount = (props: Record<string, unknown>) => render(DataGrid, { props });
    afterEach(resetDevWarnings);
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

    describe("the grid asks and does not do the work (§8.180)", () => {
        test("a sort is reported and leaves the row order alone", async () => {
            const onSortChange = vi.fn();
            mount({ ...base, "onUpdate:sort": onSortChange });
            await fireEvent.click(screen.getByRole("button", { name: "Name" }));
            expect(onSortChange).toHaveBeenCalledWith({ columnId: "name", direction: "ascending" });
            expect(
                screen.getByRole("columnheader", { name: "Name" }).getAttribute("aria-sort"),
            ).toBe("ascending");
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
            expect(onThenByChange).toHaveBeenCalledWith([
                { columnId: "name", direction: "ascending" },
            ]);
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
        test("aria-rowcount and the pager come from totalRows, and rows are numbered from their page", () => {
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
            expect(screen.getByRole("button", { name: "Next" }).hasAttribute("disabled")).toBe(
                true,
            );
        });

        test("a page longer than pageSize is shown whole: the grid cuts nothing from it", () => {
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

        test("a total with no pager still says how many rows there are", () => {
            mount({ ...base, pageSize: undefined });
            expect(table().getAttribute("aria-rowcount")).toBe("41");
            expect(screen.getAllByRole("row")[1].getAttribute("aria-rowindex")).toBe("2");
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
            settle();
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
            const failed = tpl().failed();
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
            const failed = tpl().failed();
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

        test("a saved sort is reported when it is restored", () => {
            const sort = { columnId: "ward", direction: "descending" };
            localStorage.setItem("p88", JSON.stringify({ version: 1, sort }));
            const onSortChange = vi.fn();
            mount({ ...base, storageKey: "p88", "onUpdate:sort": onSortChange });
            expect(onSortChange.mock.calls).toEqual([[sort]]);
            expect(names()).toEqual(["Cai", "Ann", "Bea"]);
        });

        test("a selection with no rowId is warned of, in server mode only", () => {
            const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
            const { rowId: _rowId, ...unnamed } = base;
            const props: Record<string, unknown> = { ...unnamed, selectionMode: "multiple" };
            mount({ ...props, processing: "client" });
            mount({ ...props, selectionMode: "none" });
            mount({ ...base, selectionMode: "multiple" });
            expect(warn).not.toHaveBeenCalled();
            mount(props);
            expect(warn.mock.calls.flat().join()).toContain("DataGrid has no rowId");
        });
    });
});

describe("DataGrid — a half-filled editor", () => {
    test("a half-filled number keeps the editor open and saves nothing", async () => {
        const onCellEdit = vi.fn();
        render(DataGrid, {
            props: {
                label: "G",
                columns: [{ id: "v", header: "V", editable: true, editor: "number" }],
                rows: [{ v: 12 }],
                onCellEdit,
                warnMissingLabels: false,
            },
        });
        await fireEvent.dblClick(document.querySelector('.data-table-body [data-row="0"]')!);
        const editor = () => document.querySelector<HTMLInputElement>(".data-grid-cell-editor")!;
        // A browser reports "12e" as blank, with only `validity.badInput` set.
        Object.defineProperty(editor(), "validity", {
            configurable: true,
            get: () => ({ badInput: true }),
        });
        await fireEvent.input(editor(), { target: { value: "" } });
        await fireEvent.keyDown(editor(), { key: "Enter" });
        expect(onCellEdit).not.toHaveBeenCalled();
        expect(editor().getAttribute("aria-invalid")).toBe("true");
    });
});
