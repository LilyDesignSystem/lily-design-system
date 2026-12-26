// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { DataGrid } from "./data-grid.js";
import type { DataGridColumn, DataGridLabels } from "./data-grid.js";

if (!customElements.get("data-grid")) customElements.define("data-grid", DataGrid);

const LABELS: DataGridLabels = {
    search: "Search rows",
    previousPage: "Previous",
    nextPage: "Next",
    pageStatus: (p, c, n) => `Page ${p} of ${c} (${n})`,
    sortAnnouncement: (h, d) => `${h} sorted ${d}`,
    filterAnnouncement: (m, t) => `${m} of ${t} rows match`,
};

let grid: DataGrid;
function mount(props: Record<string, unknown> = {}, attrs: Record<string, string> = {}): DataGrid {
    grid = document.createElement("data-grid") as DataGrid;
    grid.setAttribute("label", "Users");
    for (const [k, v] of Object.entries(attrs)) grid.setAttribute(k, v);
    grid.columns = (props.columns as DataGridColumn[]) ?? [
        { id: "name", header: "Name", sortable: true },
        { id: "team", header: "Team", sortable: true },
    ];
    grid.rows = (props.rows as never) ?? [];
    grid.labels = (props.labels as DataGridLabels) ?? LABELS;
    for (const [k, v] of Object.entries(props))
        if (!["columns", "rows", "labels"].includes(k))
            (grid as never as Record<string, unknown>)[k] = v;
    document.body.append(grid);
    return grid;
}
const bodyRows = () =>
    Array.from(grid.querySelectorAll<HTMLElement>(".data-table-body .data-table-row"));
const firstCol = () =>
    bodyRows().map((r) => r.querySelector(".data-table-td")!.textContent?.trim());
const key = (el: Element, k: string, init: KeyboardEventInit = {}) =>
    el.dispatchEvent(
        new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...init }),
    );
const status = () => grid.querySelector(".data-grid-status")?.textContent;
const search = () => grid.querySelector<HTMLInputElement>(".data-grid-search")!;
const type = (value: string) => {
    search().value = value;
    search().dispatchEvent(new Event("input", { bubbles: true }));
};
const sortButton = (header: string) =>
    Array.from(grid.querySelectorAll<HTMLElement>(".data-grid-sort-button")).find(
        (b) => b.textContent === header,
    )!;
const active = () => grid.querySelector<HTMLElement>("[data-row][data-col][tabindex='0']")!;

beforeEach(() => localStorage.clear());
afterEach(() => {
    document.body.innerHTML = "";
    document.documentElement.removeAttribute("dir");
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

const WORLD = [
    { name: "Zoë Müller", team: "Red" },
    { name: "Bob Stone", team: "Blue" },
    { name: "Alice Stone", team: "Green" },
];

describe("search: every word, any order, ignoring diacritics; Escape clears; field select", () => {
    test("§8.90 every word must appear, in any order, across cells", () => {
        mount({ rows: WORLD });
        type("stone alice");
        expect(firstCol()).toEqual(["Alice Stone"]);
        type("bob blue");
        expect(firstCol()).toEqual(["Bob Stone"]);
    });
    test("§8.92 diacritics are ignored both ways", () => {
        mount({ rows: WORLD });
        type("zoe muller");
        expect(firstCol()).toEqual(["Zoë Müller"]);
    });
    test("§8.94 Escape clears the search, restores every row and announces", () => {
        mount({ rows: WORLD });
        type("alice");
        key(search(), "Escape");
        expect(firstCol()).toHaveLength(3);
        expect(search().value).toBe("");
        expect(status()).toBe("3 of 3 rows match");
    });
    test("§8.132 the search field carries the headless search-input class", () => {
        mount({ rows: WORLD });
        expect(search().classList.contains("search-input")).toBe(true);
    });
    test("§8.133 the field select shows only when labels.searchField and searchAllFields name it, and limits the search", () => {
        mount({ rows: WORLD });
        expect(grid.querySelector(".data-grid-search-field")).toBeNull();
        document.body.innerHTML = "";
        mount({
            rows: WORLD,
            labels: { ...LABELS, searchField: "Search in", searchAllFields: "All columns" },
        });
        const select = grid.querySelector<HTMLSelectElement>(".data-grid-search-field")!;
        expect(Array.from(select.options).map((o) => o.textContent)).toEqual([
            "All columns",
            "Name",
            "Team",
        ]);
        type("stone");
        expect(firstCol()).toHaveLength(2);
        select.value = "team";
        select.dispatchEvent(new Event("change", { bubbles: true }));
        expect(firstCol()).toHaveLength(0);
    });
});

describe("virtual scrolling", () => {
    const cell = (r: number, c: number) =>
        grid.querySelector<HTMLElement>(`.data-table-body [data-row="${r}"][data-col="${c}"]`)!;
    function virtualGrid(props: Partial<DataGrid> = {}) {
        const rows = Array.from({ length: 200 }, (_, i) => ({ name: "User " + i, email: "" }));
        mount({ rows, virtualize: { rowHeight: 20, height: 100, overscan: 0 }, ...props });
        const scroll = grid.querySelector<HTMLElement>(".data-grid-scroll")!;
        function move(top: number) {
            scroll.scrollTop = top;
            scroll.dispatchEvent(new Event("scroll"));
        }
        return { scroll, move };
    }

    test("§8.55 scrolling keeps focus, row order and the scroll region across overlapping windows", () => {
        const { scroll, move } = virtualGrid();
        const first = cell(0, 0);
        first.focus();
        const common = cell(3, 0);
        move(60);
        expect(document.activeElement).toBe(first);
        expect(cell(3, 0)).toBe(common);
        expect(firstCol()).toEqual(["User 0", "User 3", "User 4", "User 5", "User 6", "User 7"]);
        move(1000);
        expect(firstCol()).toEqual([
            "User 0",
            "User 50",
            "User 51",
            "User 52",
            "User 53",
            "User 54",
        ]);
        expect(cell(50, 0).parentElement!.getAttribute("aria-rowindex")).toBe("52");
        cell(52, 1).focus();
        move(0);
        expect(firstCol()).toEqual(["User 0", "User 1", "User 2", "User 3", "User 4", "User 52"]);
        expect(document.activeElement).toBe(cell(52, 1));
        expect(grid.querySelectorAll('[data-col][tabindex="0"]')).toHaveLength(1);
        expect(grid.querySelector(".data-grid-scroll")).toBe(scroll);
        key(cell(52, 1), "ArrowDown");
        expect(document.activeElement).toBe(cell(53, 1));
    });

    test("§8.55 table mode keeps a focused control in its row until focus leaves", () => {
        const { move } = virtualGrid({ mode: "table", selectionMode: "multiple" });
        const checkbox = cell(1, 0).querySelector("input")!;
        checkbox.focus();
        move(1000);
        expect(document.activeElement).toBe(checkbox);
        expect(cell(1, 0).querySelector("input")).toBe(checkbox);
        expect(cell(50, 0)).toBeTruthy();
        checkbox.blur();
        move(1100);
        expect(cell(1, 0)).toBeNull();
    });

    test("§8.55 scroll events from the old region cannot move a new page or steal focus", () => {
        const { move } = virtualGrid({ pageSize: 50 });
        grid.page = 2;
        cell(0, 0).focus();
        move(400);
        expect(document.activeElement).toBe(cell(0, 0));
        expect(firstCol()).toEqual(["User 50", "User 51", "User 52", "User 53", "User 54"]);
    });

    test("§8.55 scrolling retains the active draft, its selection and exactly one commit", () => {
        const onCellEdit = vi.fn();
        virtualGrid({ columns: [{ id: "name", header: "Name", editable: true }], onCellEdit });
        cell(2, 0).focus();
        key(cell(2, 0), "F2");
        const field = grid.querySelector<HTMLInputElement>(".data-grid-cell-editor")!;
        field.value = "New name";
        field.dispatchEvent(new Event("input", { bubbles: true }));
        field.setSelectionRange(1, 4);
        const scroll = grid.querySelector<HTMLElement>(".data-grid-scroll")!;
        scroll.scrollTop = 1100;
        scroll.dispatchEvent(new Event("scroll"));
        expect(document.activeElement).toBe(field);
        expect([field.selectionStart, field.selectionEnd]).toEqual([1, 4]);
        expect(cell(55, 0)).toBeTruthy();
        expect(onCellEdit).not.toHaveBeenCalled();
        key(field, "Enter");
        expect(onCellEdit).toHaveBeenCalledExactlyOnceWith(
            expect.objectContaining({ value: "New name", previous: "User 2" }),
        );
    });

    test("§8.55 filtering a deeply scrolled view renders the matching rows immediately", () => {
        const { move } = virtualGrid();
        move(3000);
        grid.filter = "User 199";
        expect(firstCol()).toEqual(["User 199"]);
        grid.filter = "absent";
        expect(firstCol()).toEqual([]);
    });
});

describe("rowFilter and multi-column sort", () => {
    const people = [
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
    test("§8.95 rowFilter hides the rows it rejects, combining with the text filter", () => {
        mount({
            columns: cols,
            rows: people,
            rowFilter: (r: Record<string, unknown>) => r.team === "a",
        });
        expect(firstCol()).toEqual(["Alice", "Cara"]);
        type("cara");
        expect(firstCol()).toEqual(["Cara"]);
    });
    test("§8.97 Shift+click adds a secondary key that breaks ties; it cycles ascending, descending, off", () => {
        mount({ columns: cols, rows: people });
        sortButton("Team").click();
        sortButton("Age").dispatchEvent(new MouseEvent("click", { bubbles: true, shiftKey: true }));
        expect(firstCol()).toEqual(["Cara", "Alice", "Bob", "Dan"]);
        sortButton("Age").dispatchEvent(new MouseEvent("click", { bubbles: true, shiftKey: true }));
        expect(firstCol()).toEqual(["Alice", "Cara", "Dan", "Bob"]);
        sortButton("Age").dispatchEvent(new MouseEvent("click", { bubbles: true, shiftKey: true }));
        expect(firstCol()).toEqual(["Alice", "Cara", "Bob", "Dan"]);
    });
    test("§8.99 headers carry data-sort-order while more than one key is set", () => {
        mount({ columns: cols, rows: people });
        sortButton("Team").click();
        expect(grid.querySelector("th[data-sort-order]")).toBeNull();
        sortButton("Age").dispatchEvent(new MouseEvent("click", { bubbles: true, shiftKey: true }));
        const th = Array.from(grid.querySelectorAll("th[data-col]"));
        expect(th[1].getAttribute("data-sort-order")).toBe("1");
        expect(th[2].getAttribute("data-sort-order")).toBe("2");
        expect(th[2].getAttribute("aria-sort")).toBe("ascending");
    });
    test("§8.100 a plain click sets the primary key alone and clears the secondary ones", () => {
        mount({ columns: cols, rows: people });
        sortButton("Team").click();
        sortButton("Age").dispatchEvent(new MouseEvent("click", { bubbles: true, shiftKey: true }));
        sortButton("Name").click();
        expect(firstCol()).toEqual(["Alice", "Bob", "Cara", "Dan"]);
        expect(grid.thenBy).toEqual([]);
    });
});

describe("copy to clipboard", () => {
    const L = {
        ...LABELS,
        copy: "Copy",
        copyAnnouncement: (n: number) => `${n} rows copied`,
        copyFailed: "Copy failed",
    };
    const rows = [
        { name: "Bob", team: "Blue" },
        { name: "Alice", team: "Red" },
    ];
    const flush = () => new Promise((r) => setTimeout(r, 0));
    test("§8.103 the copy button renders only when labels.copy names it", () => {
        mount({ rows });
        expect(grid.querySelector('[data-grid-export-format="copy"]')).toBeNull();
    });
    test("§8.104 copy puts the export on the clipboard (header first, tab-separated) and announces", async () => {
        const writeText = vi.fn(async () => {});
        vi.stubGlobal("navigator", { clipboard: { writeText } });
        mount({ rows, labels: L });
        grid.querySelector<HTMLElement>('[data-grid-export-format="copy"]')!.click();
        await flush();
        const text = (writeText.mock.calls[0] as unknown as [string])[0];
        expect(text.split("\r\n")[0]).toBe("Name\tTeam");
        expect(text).toContain("Bob\tBlue");
        expect(status()).toBe("2 rows copied");
    });
    test("§8.106 onCopy can take over; a failed write is announced", async () => {
        const writeText = vi.fn(async () => {});
        vi.stubGlobal("navigator", { clipboard: { writeText } });
        const onCopy = vi.fn(() => false);
        mount({ rows, labels: L, onCopy });
        grid.querySelector<HTMLElement>('[data-grid-export-format="copy"]')!.click();
        await flush();
        expect(onCopy).toHaveBeenCalled();
        expect(writeText).not.toHaveBeenCalled();
        document.body.innerHTML = "";
        vi.stubGlobal("navigator", {
            clipboard: {
                writeText: async () => {
                    throw new Error("denied");
                },
            },
        });
        (document as unknown as { execCommand: unknown }).execCommand = () => false;
        mount({ rows, labels: L });
        grid.querySelector<HTMLElement>('[data-grid-export-format="copy"]')!.click();
        await flush();
        expect(status()).toBe("Copy failed");
    });
});

describe("keyboard: type-ahead, right-to-left, movable columns", () => {
    const people = [
        { name: "Alice", team: "Red" },
        { name: "Bob", team: "Blue" },
        { name: "Bella", team: "Green" },
        { name: "Cara", team: "Blue" },
    ];
    test("§8.107 typing a letter moves to the next row whose cell in this column starts with it", () => {
        mount({ rows: people });
        key(active(), "ArrowDown");
        key(active(), "b");
        expect(active().getAttribute("data-row")).toBe("1");
        key(active(), "e");
        expect(active().getAttribute("data-row")).toBe("2");
    });
    test("§8.140 right-to-left swaps the horizontal arrows", () => {
        document.documentElement.setAttribute("dir", "rtl");
        mount({ rows: people });
        key(active(), "ArrowDown");
        key(active(), "ArrowLeft");
        expect(active().getAttribute("data-col")).toBe("1");
        key(active(), "ArrowRight");
        expect(active().getAttribute("data-col")).toBe("0");
    });
    test("§8.137 movableColumns makes every column draggable, and a column's movable=false opts out", () => {
        mount({
            rows: people,
            movableColumns: true,
            columns: [
                { id: "name", header: "Name" },
                { id: "team", header: "Team", movable: false },
            ],
        });
        const heads = Array.from(grid.querySelectorAll("thead th"));
        expect(heads[0].getAttribute("draggable")).toBe("true");
        expect(heads[1].hasAttribute("draggable")).toBe(false);
    });
});

describe("Shift range (§8.158)", () => {
    const names = (...list: string[]) => list.map((name) => ({ name, team: "x" }));
    const boxes = () =>
        Array.from(
            grid.querySelectorAll<HTMLInputElement>(".data-table-body input[type=checkbox]"),
        );
    const press = (box: HTMLInputElement, shiftKey = false) =>
        box.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, shiftKey }));
    const shared = { selectionMode: "multiple", rowId: (row: { name: string }) => row.name };

    test("§8.158 a Shift range runs from the row clicked first, wherever sorting has moved it", () => {
        const onSelectionChange = vi.fn();
        mount({ ...shared, rows: names("A", "B", "C", "D") });
        grid.addEventListener("selectionchange", onSelectionChange);
        press(boxes()[0]); // A
        sortButton("Name").click();
        sortButton("Name").click(); // descending: D C B A
        press(boxes()[1], true); // C
        expect(
            [...(onSelectionChange.mock.lastCall![0] as CustomEvent<string[]>).detail].sort(),
        ).toEqual(["A", "B", "C"]);
    });
    test("§8.158 when a filter has taken the first row away, a Shift click selects only the row clicked", () => {
        const onSelectionChange = vi.fn();
        mount({ ...shared, rows: names("Ann", "Bob", "Bea", "Bo") });
        grid.addEventListener("selectionchange", onSelectionChange);
        press(boxes()[0]); // Ann
        type("B");
        expect(boxes()).toHaveLength(3);
        press(boxes()[2], true); // Bo
        expect((onSelectionChange.mock.lastCall![0] as CustomEvent<string[]>).detail).toEqual([
            "Bo",
        ]);
    });
});

describe("in-place edit: undo and redo", () => {
    const cols: DataGridColumn[] = [{ id: "name", header: "Name", editable: true }];
    const L = {
        ...LABELS,
        undoAnnouncement: (h: string, t: string) => `Undid ${h}: ${t}`,
        redoAnnouncement: (h: string, t: string) => `Redid ${h}: ${t}`,
    };
    // Fresh rows per test: the consumer below writes each edit into them, as a real app's store would, so an undo finds the
    // value the edit left (P80-T2 drops an undo whose cell changed since).
    let rows: { name: string }[];
    beforeEach(() => {
        rows = [{ name: "Ann" }, { name: "Bob" }];
    });
    /** An `onCellEdit` that applies the edit to the row, as the consumer owns the data. */
    const applies = () =>
        vi.fn((e: { row: unknown; columnId: string; value: unknown }) => {
            (e.row as Record<string, unknown>)[e.columnId] = e.value;
        });
    const cell = (r: number, c: number) =>
        grid.querySelector<HTMLElement>(`.data-table-body [data-row="${r}"][data-col="${c}"]`)!;
    function edit(value: string): void {
        key(cell(0, 0), "F2");
        const input = grid.querySelector<HTMLInputElement>(".data-grid-cell-editor")!;
        input.value = value;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        key(input, "Enter");
    }
    test("§8.111 Ctrl+Z reports the earlier value through onCellEdit and announces it; Ctrl+Shift+Z redoes", () => {
        const onCellEdit = applies();
        mount({ columns: cols, rows, labels: L, onCellEdit });
        edit("Bea");
        key(cell(0, 0), "z", { ctrlKey: true });
        expect(onCellEdit).toHaveBeenLastCalledWith({
            rowId: "0",
            row: rows[0],
            columnId: "name",
            value: "Ann",
            previous: "Bea",
        });
        expect(status()).toBe("Undid Name: Ann");
        key(cell(0, 0), "z", { ctrlKey: true, shiftKey: true });
        expect(onCellEdit).toHaveBeenLastCalledWith({
            rowId: "0",
            row: rows[0],
            columnId: "name",
            value: "Bea",
            previous: "Ann",
        });
        expect(status()).toBe("Redid Name: Bea");
    });
    test("§8.114 with nothing to undo Ctrl+Z does nothing", () => {
        const onCellEdit = applies();
        mount({ columns: cols, rows, labels: L, onCellEdit });
        key(cell(0, 0), "z", { ctrlKey: true });
        expect(onCellEdit).not.toHaveBeenCalled();
    });
    test("§8.153 an undo is dropped, not applied, when the cell changed since the edit", () => {
        const onCellEdit = applies();
        mount({
            columns: cols,
            rows,
            labels: { ...L, undoSkipped: (h: string) => `${h} changed since; not undone` },
            onCellEdit,
        });
        edit("Bea");
        rows[0].name = "Zed"; // someone else changed it
        onCellEdit.mockClear();
        key(cell(0, 0), "z", { ctrlKey: true });
        expect(onCellEdit).not.toHaveBeenCalled();
        expect(rows[0].name).toBe("Zed");
        expect(status()).toBe("Name changed since; not undone");
        key(cell(0, 0), "y", { ctrlKey: true });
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
        mount(props);
        const select = () =>
            document.querySelector<HTMLSelectElement>("select.data-grid-cell-editor")!;
        cell(0, 0).dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
        expect(select().querySelector("optgroup")!.label).toBe("More");
        select().value = "b";
        select().dispatchEvent(new Event("change", { bubbles: true }));
        const columns = [
            { ...column, options: options.map((o) => ({ ...o, disabled: o.id === "b" })) },
        ];
        grid.columns = columns;
        select().dispatchEvent(new FocusEvent("blur"));
        expect(onCellEdit).not.toHaveBeenCalled();
        expect(select().getAttribute("aria-invalid")).toBe("true");
        select().value = "c";
        select().dispatchEvent(new Event("change", { bubbles: true }));
        key(select(), "Enter");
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
        mount(props);
        key(cell(0, 0), "F2");
        const zone = document.querySelector<HTMLSelectElement>(".data-grid-zone-editor")!;
        expect(zone.options[0].disabled).toBe(true);
        expect(zone.value).toBe("Asia/Tokyo");
        key(zone, "Escape");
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
        mount(props);
        key(cell(0, 0), "F2");
        const select = () => document.querySelector<HTMLSelectElement>(".data-grid-zone-editor")!;
        select().value = "Asia/Tokyo";
        select().dispatchEvent(new Event("change", { bubbles: true }));
        key(select(), "Enter");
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

    test("an old grouped select cannot change, save or cancel a later draft", () => {
        const onCellEdit = vi.fn();
        const options = [
            { id: "a", label: "Alpha" },
            { id: "b", label: "Beta", group: "Letters" },
            { id: "c", label: "Gamma" },
        ];
        mount({
            columns: [{ id: "s", header: "Choice", editable: true, type: "select", options }],
            rows: [{ s: "a" }],
            onCellEdit,
        });
        const select = () => grid.querySelector<HTMLSelectElement>(".data-grid-cell-editor")!;
        key(cell(0, 0), "F2");
        const old = select();
        key(old, "Escape");
        key(cell(0, 0), "F2");
        const next = select();
        next.value = "c";
        next.dispatchEvent(new Event("change"));
        old.value = "b";
        old.dispatchEvent(new Event("change"));
        old.dispatchEvent(new FocusEvent("blur"));
        key(old, "Escape");
        expect(onCellEdit).not.toHaveBeenCalled();
        expect(select()).toBe(next);
        key(next, "Enter");
        expect(onCellEdit).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ value: "c" }));
    });

    test("the zoned editor commits when focus leaves the pair and clears an error on correction", () => {
        const onCellEdit = vi.fn();
        const timeZones = [
            { id: "UTC", label: "UTC" },
            { id: "Asia/Tokyo", label: "Tokyo" },
        ];
        const column: DataGridColumn = {
            id: "t",
            header: "Start",
            type: "time-zone",
            editable: true,
            timeZones,
            validate: (v) => ((v as { time: string }).time === "10:00" ? "Unavailable" : undefined),
        };
        mount({
            columns: [column],
            rows: [{ t: { time: "09:00", timeZone: "UTC" } }],
            labels: { editCell: () => "Edit start" },
            onCellEdit,
        });
        grid.querySelector<HTMLButtonElement>(".data-grid-edit-button")!.click();
        const time = () => grid.querySelector<HTMLInputElement>(".data-grid-zoned-editor input")!;
        const zone = () => grid.querySelector<HTMLSelectElement>(".data-grid-zone-editor")!;
        const changeTime = (value: string) => {
            time().value = value;
            time().dispatchEvent(new Event("input"));
        };
        const first = zone();
        changeTime("10:00");
        time().dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: first }));
        expect(zone()).toBe(first);
        first.value = "Asia/Tokyo";
        first.dispatchEvent(new Event("change"));
        first.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
        expect(onCellEdit).not.toHaveBeenCalled();
        expect(time().getAttribute("aria-invalid")).toBe("true");
        expect(zone().value).toBe("Asia/Tokyo");
        changeTime("11:30");
        expect(grid.querySelector(".data-grid-cell-error")).toBeNull();
        for (const input of [time(), zone()]) {
            expect(input.hasAttribute("aria-describedby")).toBe(false);
            expect(input.hasAttribute("aria-invalid")).toBe(false);
        }
        first.value = "UTC";
        first.dispatchEvent(new Event("change"));
        first.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
        expect(onCellEdit).not.toHaveBeenCalled();
        key(time(), "Enter");
        expect(onCellEdit).toHaveBeenCalledExactlyOnceWith(
            expect.objectContaining({ value: { time: "11:30", timeZone: "Asia/Tokyo" } }),
        );
    });

    test("a browser adding zero seconds does not change the stored time or add history", () => {
        const onCellEdit = vi.fn();
        const original = { timeZone: "UTC", time: "09:30" };
        mount({
            columns: [
                {
                    id: "t",
                    header: "Time",
                    type: "time-zone",
                    editable: true,
                    timeZones: [{ id: "UTC", label: "UTC" }],
                },
            ],
            rows: [{ t: original }],
            onCellEdit,
        });
        key(cell(0, 0), "F2");
        const time = grid.querySelector<HTMLInputElement>(".data-grid-zoned-editor input")!;
        time.value = "09:30:00";
        time.dispatchEvent(new Event("input"));
        key(time, "Enter");
        expect(grid.querySelector(".data-grid-zoned-editor")).toBeNull();
        expect(onCellEdit).not.toHaveBeenCalled();
        key(cell(0, 0), "z", { ctrlKey: true });
        expect(onCellEdit).not.toHaveBeenCalled();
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
            mount(props);
            const editor = () => grid.querySelector<HTMLInputElement>(".data-grid-cell-editor")!;
            key(cell(0, 0), "F2");
            if (change === "lock") {
                editor().value = "8";
                editor().dispatchEvent(new Event("input"));
            }
            Object.assign(grid, update);
            if (change === "lock") {
                key(editor(), "Enter");
            } else {
                editor().dispatchEvent(new FocusEvent("blur"));
            }
            expect(parse).not.toHaveBeenCalled();
            expect(onCellEdit).not.toHaveBeenCalled();
            expect(editor()).toBeNull();
            expect(status()).toBe(change === "lock" ? "Dose cancelled" : "Dose changed");
            key(cell(0, 0), "z", { ctrlKey: true });
            expect(onCellEdit).not.toHaveBeenCalled();
        },
    );

    test("§8.161 a delayed person editor cannot commit or cancel a new edit of the same cell", async () => {
        type Actions = { commit: (value: unknown) => void; cancel: () => void };
        let active!: Actions;
        const personEditor = (ctx: Actions) => {
            active = ctx;
            return document.createElement("button");
        };
        const onCellEdit = vi.fn();
        const columns: DataGridColumn[] = [
            { id: "p", header: "Person", type: "person", editable: true, personEditor },
        ];
        const props = { label: "G", columns, rows: [{ p: { id: "a", name: "Ann" } }], onCellEdit };
        mount(props);
        key(cell(0, 0), "F2");
        const old = active;
        old.cancel();
        key(cell(0, 0), "F2");
        const current = active;
        expect(current).not.toBe(old);
        const choice = { id: "b", name: "Bo" };
        old.cancel();
        old.commit(choice);
        expect(onCellEdit).not.toHaveBeenCalled();
        current.commit(choice);
        current.commit(choice);
        expect(onCellEdit).toHaveBeenCalledTimes(1);
        expect(onCellEdit).toHaveBeenCalledWith(expect.objectContaining({ value: choice }));
    });

    test("§8.159 an undo is dropped when its column can no longer be edited", () => {
        const onCellEdit = applies();
        const columns: DataGridColumn[] = [
            { id: "name", header: "Name", editable: true },
            { id: "team", header: "Team", editable: true },
        ];
        mount({
            columns,
            rows,
            labels: { ...L, undoSkipped: (h: string) => `${h} not undone` },
            onCellEdit,
        });
        edit("Bea");
        grid.columns = [{ id: "name", header: "Name" }, columns[1]]; // the person's permission was taken away
        onCellEdit.mockClear();
        key(cell(0, 0), "z", { ctrlKey: true });
        expect(onCellEdit).not.toHaveBeenCalled();
        expect(status()).toBe("Name not undone");
        grid.columns = columns;
        key(cell(0, 0), "y", { ctrlKey: true });
        expect(onCellEdit).not.toHaveBeenCalled(); // the dropped step is not on the redo stack either
    });
    test("§8.154 a redo is dropped when the cell no longer holds what the undo left", () => {
        const onCellEdit = applies();
        mount({ columns: cols, rows, labels: L, onCellEdit });
        edit("Bea");
        key(cell(0, 0), "z", { ctrlKey: true });
        expect(rows[0].name).toBe("Ann");
        rows[0].name = "Cy";
        onCellEdit.mockClear();
        key(cell(0, 0), "y", { ctrlKey: true });
        expect(onCellEdit).not.toHaveBeenCalled();
        expect(rows[0].name).toBe("Cy");
    });
    test("§8.155 a dropped step does not block the earlier ones, and with no undoSkipped nothing is announced", () => {
        const onCellEdit = applies();
        mount({ columns: cols, rows, labels: L, onCellEdit });
        edit("Bea");
        edit("Cy");
        rows[0].name = "Dee";
        key(cell(0, 0), "z", { ctrlKey: true }); // dropped: the name changed since "Cy"
        expect(rows[0].name).toBe("Dee");
        expect(status()).not.toMatch(/Undid/);
        rows[0].name = "Bea"; // back to what the first edit left
        key(cell(0, 0), "z", { ctrlKey: true }); // the first edit is next
        expect(rows[0].name).toBe("Ann");
        expect(status()).toBe("Undid Name: Ann");
    });
});

describe("empty values, nulls first or last, locale sort, pager landmark, label warning", () => {
    const cols: DataGridColumn[] = [
        { id: "name", header: "Name", sortable: true },
        { id: "note", header: "Note" },
    ];
    const rows = [
        { name: "Item 10", note: "a" },
        { name: null, note: "" },
        { name: "Item 2", note: null },
        { name: "Äpfel", note: undefined },
    ];
    const notes = () => bodyRows().map((r) => r.querySelectorAll<HTMLElement>(".data-table-td")[1]);
    test("§8.117 without emptyValue a missing value shows nothing and is data-empty", () => {
        mount({ columns: cols, rows });
        expect(notes().map((c) => c.textContent?.trim())).toEqual(["a", "", "", ""]);
        expect(notes().map((c) => c.hasAttribute("data-empty"))).toEqual([false, true, true, true]);
    });
    test("§8.118 emptyValue is shown for null, undefined and an empty string, never for a real value; a column's own wins", () => {
        mount({ columns: [cols[0], { ...cols[1], emptyValue: "n/a" }], rows, emptyValue: "—" });
        expect(notes().map((c) => c.textContent?.trim())).toEqual(["a", "n/a", "n/a", "n/a"]);
        expect(firstCol()[1]).toBe("—");
    });
    test("§8.121 missing values sort last in both directions; nulls=first puts them first", () => {
        mount({ columns: cols, rows });
        sortButton("Name").click();
        expect(firstCol().at(-1)).toBe("");
        sortButton("Name").click();
        expect(firstCol().at(-1)).toBe("");
        document.body.innerHTML = "";
        mount({ columns: cols, rows, nulls: "first" });
        sortButton("Name").click();
        expect(firstCol()[0]).toBe("");
    });
    test("§8.123 without a locale text sorts by code point; with one, by Intl.Collator (numbers by value)", () => {
        mount({ columns: cols, rows });
        sortButton("Name").click();
        expect(firstCol()).toEqual(["Item 10", "Item 2", "Äpfel", ""]);
        document.body.innerHTML = "";
        mount({ columns: cols, rows, locale: "de" });
        sortButton("Name").click();
        expect(firstCol()).toEqual(["Äpfel", "Item 2", "Item 10", ""]);
    });
    test("§8.148 labels.pagination makes the pager a <nav> named by it; without it the pager is a div", () => {
        mount({ rows: WORLD, labels: { ...LABELS, pagination: "Pages" } }, { "page-size": "1" });
        const nav = grid.querySelector(".data-grid-pagination")!;
        expect(nav.tagName).toBe("NAV");
        expect(nav.getAttribute("aria-label")).toBe("Pages");
        document.body.innerHTML = "";
        mount({ rows: WORLD }, { "page-size": "1" });
        expect(grid.querySelector(".data-grid-pagination")!.tagName).toBe("DIV");
    });
    test("§8.128 features that need labels the bundle lacks are named once; warnMissingLabels=false silences it", () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        mount(
            {
                columns: [{ id: "name", header: "Name", sortable: true }],
                rows: [{ name: "a" }],
                labels: {},
            },
            { "selection-mode": "multiple" },
        );
        const messages = warn.mock.calls
            .map((c) => String(c[0]))
            .filter((m) => m.startsWith("[data-grid]"));
        expect(messages).toHaveLength(1);
        expect(messages[0]).toContain("controls with no name: selectAll");
        document.body.innerHTML = "";
        warn.mockClear();
        mount(
            {
                columns: [{ id: "name", header: "Name", sortable: true }],
                rows: [{ name: "a" }],
                labels: {},
            },
            { "selection-mode": "multiple", "no-warn-missing-labels": "" },
        );
        expect(warn.mock.calls.filter((c) => String(c[0]).startsWith("[data-grid]"))).toHaveLength(
            0,
        );
    });
});

describe("a number typed in the reader's language (P80-T1)", () => {
    const at = (r: number, c: number) =>
        grid.querySelector<HTMLElement>(`.data-table-body [data-row="${r}"][data-col="${c}"]`)!;
    const dose = [{ id: "dose", header: "Dose", editable: true, editor: "number" }];
    test("P80-T1 with a locale, the number editor is a text box that reads the reader's decimal sign", () => {
        const fn = vi.fn();
        mount({
            columns: [{ id: "dose", header: "Dose", editable: true, editor: "number" }],
            rows: [{ dose: 1.234 }],
            onCellEdit: fn,
            locale: "de",
        });
        at(0, 0).focus();
        key(at(0, 0), "F2");
        const input = grid.querySelector<HTMLInputElement>(".data-grid-cell-editor")!;
        expect(input.type).toBe("text");
        expect(input.getAttribute("inputmode")).toBe("decimal");
        expect(input.value).toBe("1,234");
        input.value = "1,5";
        input.dispatchEvent(new Event("input"));
        key(input, "Enter");
        expect(fn).toHaveBeenCalledWith(
            expect.objectContaining({ columnId: "dose", value: 1.5, previous: 1.234 }),
        );
    });
    test("P80-T1 keeps the opening locale until the number editor closes", () => {
        const onCellEdit = vi.fn();
        mount({
            columns: [{ id: "dose", header: "Dose", editable: true, editor: "number" }],
            rows: [{ dose: 1.234 }],
            onCellEdit,
            locale: "de",
        });
        at(0, 0).focus();
        key(at(0, 0), "F2");
        const editor = () => grid.querySelector<HTMLInputElement>(".data-grid-cell-editor")!;
        grid.locale = "en";
        expect(editor().value).toBe("1,234");
        key(editor(), "Enter");
        expect(onCellEdit).not.toHaveBeenCalled();
        expect(editor()).toBeNull();
    });

    test("P80-T1 an untouched exponent is not an edit", () => {
        const onCellEdit = vi.fn();
        mount({
            columns: [{ id: "dose", header: "Dose", editable: true, editor: "number" }],
            rows: [{ dose: 1.234e-7 }],
            onCellEdit,
            locale: "de",
        });
        at(0, 0).focus();
        key(at(0, 0), "F2");
        const editor = () => grid.querySelector<HTMLInputElement>(".data-grid-cell-editor")!;
        expect(editor().value).toBe("1.234e-7");
        key(editor(), "Enter");
        expect(onCellEdit).not.toHaveBeenCalled();
        expect(editor()).toBeNull();
    });

    test("P80-T1 rejects invalid numbers without a column type and accepts a correction", () => {
        const onCellEdit = vi.fn();
        mount({
            columns: [{ id: "dose", header: "Dose", editable: true, editor: "number" }],
            rows: [{ dose: 1.234 }],
            onCellEdit,
            locale: "de",
        });
        at(0, 0).focus();
        key(at(0, 0), "F2");
        const editor = () => grid.querySelector<HTMLInputElement>(".data-grid-cell-editor")!;
        editor().value = "oops";
        editor().dispatchEvent(new Event("input"));
        key(editor(), "Enter");
        expect(onCellEdit).not.toHaveBeenCalled();
        expect(editor().getAttribute("aria-invalid")).toBe("true");
        expect(editor().value).toBe("oops");
        editor().value = "2,5";
        editor().dispatchEvent(new Event("input"));
        key(editor(), "Enter");
        expect(onCellEdit).toHaveBeenCalledTimes(1);
        expect(onCellEdit).toHaveBeenCalledWith(
            expect.objectContaining({ previous: 1.234, value: 2.5 }),
        );
    });

    test("P80-T1 without a locale, the number editor is the browser's number box", () => {
        mount({
            columns: [{ id: "dose", header: "Dose", editable: true, editor: "number" }],
            rows: [{ dose: 1.5 }],
        });
        at(0, 0).focus();
        key(at(0, 0), "F2");
        expect(grid.querySelector<HTMLInputElement>(".data-grid-cell-editor")!.type).toBe("number");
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
        mount({
            columns: cols,
            rows: people,
            labels: { columnVisibility: "Columns" },
            storageKey: "lily-p80-t5",
        });
        await vi.waitFor(() => expect(heads().some((h) => h.includes("Email"))).toBe(false));
        expect(heads().some((h) => h.includes("Name"))).toBe(true);
        expect(document.querySelector(".data-table-head")!.innerHTML).not.toContain("-5px");
        expect(firstCell()).toBe("Bob");
        await vi.waitFor(() => expect(localStorage.getItem("lily-p80-t5")).not.toMatch(/gone|-5/));
    });

    test("unreadable saved text is ignored, without an error", async () => {
        localStorage.setItem("lily-p80-t5", "{ not json");
        mount({
            columns: cols,
            rows: people,
            labels: { columnVisibility: "Columns" },
            storageKey: "lily-p80-t5",
        });
        await vi.waitFor(() => expect(heads().some((h) => h.includes("Email"))).toBe(true));
    });

    test("an old shape goes through storageUpgrade, and the view is saved with a version", async () => {
        localStorage.setItem("lily-p80-t5", JSON.stringify({ hidden: ["email"] }));
        const storageUpgrade = vi.fn((saved: Record<string, unknown>) => ({
            hiddenColumnIds: saved["hidden"],
        }));
        mount({
            columns: cols,
            rows: people,
            labels: { columnVisibility: "Columns" },
            storageKey: "lily-p80-t5",
            storageUpgrade,
        });
        await vi.waitFor(() => expect(heads().some((h) => h.includes("Email"))).toBe(false));
        expect(storageUpgrade).toHaveBeenCalledWith({ hidden: ["email"] }, 0);
        await vi.waitFor(() =>
            expect(JSON.parse(localStorage.getItem("lily-p80-t5")!).version).toBe(1),
        );
    });
});

describe("column resize pointer ownership", () => {
    function setupResize() {
        const columns = [{ id: "name", header: "Name", resizable: true, width: 120 }];
        mount({ columns });
        const unmount = () => grid.remove();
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
        }
        return { send, width, unmount, handle };
    }

    test("RTL resize follows the pointer and keeps the opening direction during a drag", async () => {
        const { send, width } = setupResize();
        const root = grid;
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
        const root = grid;
        const press = (button: string) => key(handle(), button);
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

describe("column drag and editable files", () => {
    function drag(target: Element, type: string, dataTransfer: object = { setData: vi.fn() }) {
        const event = Object.assign(new Event(type, { bubbles: true, cancelable: true }), {
            dataTransfer,
        });
        target.dispatchEvent(event);
        return event.defaultPrevented;
    }
    const headers = () => grid.querySelectorAll<HTMLElement>("thead th");
    const columns = [
        { id: "a", header: "A" },
        { id: "b", header: "B", hidable: true },
        { id: "c", header: "C" },
    ];
    test("column drag cancellation and unrelated drops leave order and defaults alone", () => {
        mount({ columns, movableColumns: true });
        const [a, b] = headers();
        drag(a, "dragstart");
        expect(drag(b, "dragover")).toBe(true);
        drag(a, "dragend");
        expect(drag(b, "dragover")).toBe(false);
        expect(drag(b, "drop")).toBe(false);
        expect(headers()[0].textContent).toBe("A");
    });
    test("column drag keeps a hidden column in its slot and consumes the drag once", () => {
        mount({
            columns,
            movableColumns: true,
            labels: {
                columnVisibility: "Columns",
                columnVisibilityOption: (h: string) => h,
                columnMoveAnnouncement: (h: string, pos: number, n: number) =>
                    h + " " + pos + "/" + n,
            },
        });
        grid.querySelector<HTMLInputElement>("input[type=checkbox]")!.click();
        const orders = vi.fn();
        grid.addEventListener("columnorderchange", (e) => orders((e as CustomEvent).detail));
        const [a, c] = headers();
        drag(a, "dragstart");
        expect(drag(c, "drop")).toBe(true);
        expect(orders.mock.calls).toEqual([[["c", "b", "a"]]]);
        expect(status()).toBe("A 2/2");
        expect(drag(headers()[0], "drop")).toBe(false);
        expect(orders).toHaveBeenCalledTimes(1);
        headers()[1].focus();
        key(headers()[1], "ArrowLeft", { altKey: true });
        expect(orders).toHaveBeenLastCalledWith(["a", "b", "c"]);
    });
    test("column drag cannot move a replaced source", () => {
        mount({ columns, movableColumns: true });
        drag(headers()[0], "dragstart");
        grid.columns = columns.map((c) => ({ ...c, movable: c.id !== "a" }));
        drag(headers()[1], "drop");
        expect(headers()[0].textContent).toBe("A");
    });

    const fileColumn: DataGridColumn = {
        id: "f",
        header: "Files",
        type: "file",
        editable: true,
        multiple: false,
        accept: ".txt",
    };
    const file = new File(["text"], "chosen.txt");
    const input = () => grid.querySelector<HTMLInputElement>("input[type=file]")!;
    const select = (control: HTMLInputElement, files: File[]) => {
        Object.defineProperty(control, "files", { value: files, configurable: true });
        control.dispatchEvent(new Event("change", { bubbles: true }));
    };
    test("file cell keyboard entry, empty chooser, repeated selection and single-file drops", () => {
        const onFilesSelected = vi.fn(),
            events = vi.fn();
        mount({ columns: [fileColumn], rows: [{ f: null }], onFilesSelected });
        grid.addEventListener("filesselected", (e) => events((e as CustomEvent).detail));
        const cell = bodyRows()[0].querySelector<HTMLElement>("td")!;
        cell.focus();
        key(cell, "Enter");
        expect(document.activeElement).toBe(input());
        expect(input().accept).toBe(".txt");
        expect(input().multiple).toBe(false);
        key(input(), "Escape");
        expect(document.activeElement).toBe(cell);
        select(input(), []);
        expect(onFilesSelected).not.toHaveBeenCalled();
        select(input(), [file]);
        select(input(), [file]);
        expect(drag(cell, "dragover", { types: ["text/plain"] })).toBe(false);
        expect(drag(cell, "dragover", { types: ["Files"] })).toBe(true);
        expect(drag(cell, "drop", { files: [file, new File([], "other")] })).toBe(true);
        expect(onFilesSelected).toHaveBeenCalledTimes(3);
        for (const [event] of onFilesSelected.mock.calls)
            expect(event).toMatchObject({ rowId: "0", columnId: "f", files: [file] });
        expect(events.mock.calls).toEqual(onFilesSelected.mock.calls);
    });
    test("populated file cell allows keyboard access to remove and choose without deleting", () => {
        const onFileRemove = vi.fn();
        mount({
            columns: [fileColumn],
            rows: [{ f: [{ id: "one", name: "one.txt" }] }],
            labels: { removeFile: (name: string) => name },
            onFileRemove,
        });
        const cell = input().closest("td")!;
        const remove = cell.querySelector<HTMLButtonElement>(".data-grid-file-remove")!;
        cell.focus();
        key(cell, "Enter");
        expect(document.activeElement).toBe(remove);
        expect(input().tabIndex).toBe(0);
        key(remove, "Escape");
        expect(document.activeElement).toBe(cell);
        expect(remove.tabIndex).toBe(-1);
        expect(input().tabIndex).toBe(-1);
        expect(onFileRemove).not.toHaveBeenCalled();
    });
    test.each(["input", "remove", "drop"])(
        "file cell ignores stale %s after permission changes",
        (action) => {
            const onFilesSelected = vi.fn(),
                onFileRemove = vi.fn(),
                events = vi.fn();
            mount({
                columns: [fileColumn],
                rows: [{ f: [{ id: "old", name: "old.txt" }] }],
                labels: { removeFile: (name: string) => name },
                onFilesSelected,
                onFileRemove,
            });
            grid.addEventListener("filesselected", events);
            grid.addEventListener("fileremove", events);
            const original = input(),
                remove = grid.querySelector<HTMLButtonElement>(".data-grid-file-remove")!;
            const cell = original.closest("td")!;
            grid.columns = [{ ...fileColumn, editable: false }];
            if (action === "input") select(original, [file]);
            if (action === "remove") remove.click();
            if (action === "drop") drag(cell, "drop", { files: [file] });
            expect(onFilesSelected).not.toHaveBeenCalled();
            expect(onFileRemove).not.toHaveBeenCalled();
            expect(events).not.toHaveBeenCalled();
            grid.columns = [fileColumn];
            grid.querySelector<HTMLButtonElement>(".data-grid-file-remove")!.click();
            expect(onFileRemove).toHaveBeenCalledExactlyOnceWith(
                expect.objectContaining({ fileId: "old" }),
            );
            expect(events).toHaveBeenCalledTimes(1);
        },
    );
});

describe("radio cells and paging", () => {
    const renderRadios = (
        columns: DataGridColumn[],
        rows: Record<string, unknown>[],
        props: Record<string, unknown> = {},
    ) => mount({ columns, rows, ...props });
    const dataCell = (row: number, col: number) =>
        grid.querySelector<HTMLElement>(`tbody [data-row="${row}"][data-col="${col}"]`)!;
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
        renderRadios(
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
        renderRadios([radioColumn], [{ p: "hi" }]);
        const cell = dataCell(0, 0);
        cell.focus();
        key(cell, "Enter");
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
        key(hi, "Escape");
        expect(document.activeElement).toBe(cell);
        expect(lo.tabIndex).toBe(-1);
        expect(hi.tabIndex).toBe(-1);
    });
    test("radio cells have no separate editor on F2 or double click", async () => {
        renderRadios([radioColumn], [{ p: "lo" }]);
        const cell = dataCell(0, 0);
        cell.focus();
        key(cell, "F2");
        cell.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
        expect(document.querySelector(".data-grid-cell-editor")).toBeNull();
        expect(choices(dataCell(0, 0))).toHaveLength(3);
    });
    test.each(["lo", null])(
        "radio cells restore the stored choice %s after rejected validation",
        (p) => {
            const onCellEdit = vi.fn();
            renderRadios([{ ...radioColumn, validate: () => "Unavailable" }], [{ p }], {
                onCellEdit,
                labels: { editError: (_h: string, m: string) => m },
            });
            const [lo, hi] = choices(dataCell(0, 0));
            hi.click();
            expect(onCellEdit).not.toHaveBeenCalled();
            expect(document.querySelector(".data-grid-status")!.textContent).toBe("Unavailable");
            expect(hi.checked).toBe(false);
            expect(lo.checked).toBe(p === "lo");
        },
    );

    test.each(["lock", "replace"])("radio cells discard delayed events after a %s", (action) => {
        const onCellEdit = vi.fn(),
            event = vi.fn();
        renderRadios([radioColumn], [{ p: "lo" }], { onCellEdit });
        grid.addEventListener("celledit", event);
        const hi = choices(dataCell(0, 0))[1];
        if (action === "lock") grid.columns = [{ ...radioColumn, editable: false }];
        else grid.rows = [{ p: null }];
        hi.checked = true;
        hi.dispatchEvent(new Event("change", { bubbles: true }));
        expect(onCellEdit).not.toHaveBeenCalled();
        expect(event).not.toHaveBeenCalled();
    });
    test("radio cells keep focus through a consumer refresh and record only accepted changes for undo", () => {
        const onCellEdit = vi.fn(({ value }) => {
            grid.rows = [{ p: value }];
        });
        renderRadios([radioColumn], [{ p: "lo" }], { onCellEdit });
        const [lo, hi, off] = choices(dataCell(0, 0));
        off.click();
        lo.dispatchEvent(new Event("change", { bubbles: true }));
        expect(onCellEdit).not.toHaveBeenCalled();
        hi.focus();
        hi.click();
        expect(onCellEdit).toHaveBeenCalledExactlyOnceWith(
            expect.objectContaining({ value: "hi", previous: "lo" }),
        );
        const selected = choices(dataCell(0, 0))[1];
        expect(document.activeElement).toBe(selected);
        key(selected, "Escape");
        key(dataCell(0, 0), "z", { ctrlKey: true });
        expect(onCellEdit).toHaveBeenCalledTimes(2);
        expect(choices(dataCell(0, 0))[0].checked).toBe(true);
    });
    test("a resized last page moves back once and updates row attributes", () => {
        mount({
            rows: WORLD,
            pageSize: 1,
            page: 3,
            rowAttrs: (r: (typeof WORLD)[number]) => ({ "data-person": r.name }),
            columns: [{ id: "name", header: "Name", cellAttrs: () => ({ "data-unit": "people" }) }],
        });
        grid.pageSize = 2;
        expect(firstCol()).toEqual(["Alice Stone"]);
        grid.querySelector<HTMLButtonElement>(".data-grid-page-previous")!.click();
        expect(firstCol()).toEqual(["Zoë Müller", "Bob Stone"]);
        expect(bodyRows()[1].dataset.person).toBe("Bob Stone");
        expect(dataCell(1, 0).dataset.unit).toBe("people");
    });
});
