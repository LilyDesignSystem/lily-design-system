// @vitest-environment jsdom
/* A save that can fail (spec §8.170–§8.173, tasks.md P89-T1). The Svelte package's e2e/slow-save.spec.ts is the real-browser check. */
import { beforeEach, describe, expect, test, vi } from "vitest";

import { DataGrid, type DataGridColumn, type DataGridLabels } from "./data-grid.js";
import { resetDevWarnings } from "./dev-warning.js";

if (!customElements.get("data-grid")) customElements.define("data-grid", DataGrid);
beforeEach(() => document.body.replaceChildren());

const key = (target: Element, init: KeyboardEventInit) =>
    target.dispatchEvent(
        new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init }),
    );
const set = (target: HTMLInputElement | HTMLSelectElement, type: string, value: string) => {
    target.value = value;
    target.dispatchEvent(new Event(type, { bubbles: true }));
};
const radioIn = (within: Element, name: string) =>
    [...within.querySelectorAll("label")]
        .find((label) => label.textContent === name)!
        .querySelector("input")!;

function show(props: Partial<DataGrid>): DataGrid {
    const grid = document.createElement("data-grid") as DataGrid;
    grid.setAttribute("label", "G");
    Object.assign(grid, { warnMissingLabels: false, ...props });
    document.body.append(grid);
    return grid;
}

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
                return void (view.rows = rows);
            }),
        );
        const view = show({ columns: COLS, rows, onCellEdit, labels });
        const answer = async (how: "resolve" | "reject", reason?: unknown) => {
            pending.shift()![how](reason);
            await new Promise((resolve) => setTimeout(resolve));
        };
        return { onCellEdit, answer, view };
    }
    function type(col: number, value: string) {
        key(cell(col), { key: "F2" });
        set(editor()!, "input", value);
        key(editor()!, { key: "Enter" });
    }

    test("§8.170 the cell is busy and its editor open until the save settles; then it closes, and can be undone", async () => {
        const { onCellEdit, answer } = mount();
        type(0, "Bea");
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
        key(cell(0), { key: "z", ctrlKey: true });
        expect(onCellEdit).toHaveBeenLastCalledWith(
            expect.objectContaining({ value: "Ann", previous: "Bea" }),
        );
    });

    test("§8.171 a save that fails keeps the draft, marks it invalid and says so; it is not undone, and can be tried again", async () => {
        const { onCellEdit, answer } = mount();
        type(0, "Bea");
        await answer("reject", new Error("Failed to fetch"));
        expect(editor()!.value).toBe("Bea");
        expect(editor()!.readOnly).toBe(false);
        expect(editor()!.getAttribute("aria-invalid")).toBe("true");
        const error = document.getElementById(editor()!.getAttribute("aria-describedby")!);
        expect(error!.textContent).toBe("Name was not saved");
        expect(status()).toBe("Name was not saved");
        expect(cell(0).hasAttribute("aria-busy")).toBe(false);
        // Tried again, it fails for the server's own reason, then works.
        key(editor()!, { key: "Enter" });
        await answer("reject", "Taken by another ward");
        expect(document.querySelector(".data-grid-cell-error")!.textContent).toBe(
            "Taken by another ward",
        );
        expect(status()).toBe("Name: Taken by another ward");
        expect(onCellEdit).toHaveBeenCalledTimes(2);
        key(editor()!, { key: "Escape" });
        expect(cell(0).textContent).toContain("Ann");
        key(cell(0), { key: "z", ctrlKey: true });
        expect(onCellEdit).toHaveBeenCalledTimes(2);
    });

    test("§8.172 one save at a time: Enter, blur, Escape, another cell and an undo all wait for it", async () => {
        const { onCellEdit, answer } = mount();
        type(0, "Bea");
        key(editor()!, { key: "Enter" });
        editor()!.dispatchEvent(new FocusEvent("blur"));
        key(editor()!, { key: "Escape" });
        key(cell(1), { key: "F2" });
        cell(1).dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
        key(cell(1), { key: "z", ctrlKey: true });
        radioIn(cell(2), "IV").click();
        expect(onCellEdit).toHaveBeenCalledTimes(1);
        expect(radioIn(cell(2), "Oral").checked).toBe(true);
        expect(editor()!.value).toBe("Bea");
        expect(cell(1).querySelector("input")).toBeNull();
        await answer("resolve");
        type(1, "7");
        expect(onCellEdit).toHaveBeenLastCalledWith(expect.objectContaining({ value: 7 }));
    });

    test("§8.173 a radio choice or an undo that fails keeps the old value and says so in the cell", async () => {
        const { onCellEdit, answer } = mount();
        const radio = (name: string) => radioIn(cell(2), name);
        radio("IV").click();
        expect(cell(2).getAttribute("aria-busy")).toBe("true");
        expect(radio("Oral").checked).toBe(true);
        await answer("reject");
        expect(radio("Oral").checked).toBe(true);
        expect(cell(2).querySelector(".data-grid-cell-error")!.textContent).toBe(
            "Route was not saved",
        );
        radio("IV").click();
        expect(document.querySelector(".data-grid-cell-error")).toBeNull();
        await answer("resolve");
        expect(radio("IV").checked).toBe(true);
        // The undo fails, so it is still there to try again.
        for (const how of ["reject", "resolve"] as const) {
            key(cell(0), { key: "z", ctrlKey: true });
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
        type(0, "Bea");
        await answer("reject", new Error("Failed to fetch"));
        expect(editor()!.getAttribute("aria-invalid")).toBe("true");
        expect(document.querySelector(".data-grid-cell-error")).toBeNull();
        expect(about()).toHaveLength(1);
        resetDevWarnings();
        key(editor()!, { key: "Enter" });
        view.remove();
        await answer("reject");
        expect(about()).toHaveLength(1);
        warn.mockRestore();
    });

    test("§8.170 an edit is committed once when the consumer's own code takes the focus", async () => {
        const onCellEdit = vi.fn(() => (document.activeElement as HTMLElement).blur());
        show({ columns: COLS, rows: [{ name: "Ann" }], onCellEdit });
        type(0, "Bea");
        expect(onCellEdit).toHaveBeenCalledTimes(1);
        expect(editor()).toBeNull();
    });

    test("§8.170 the focused editor is the same one while its save runs, and typing keeps its place when new rows arrive", async () => {
        const { answer, view } = mount();
        key(cell(0), { key: "F2" });
        editor()!.value = "Beatrice";
        editor()!.setSelectionRange(3, 3);
        editor()!.dispatchEvent(new Event("input", { bubbles: true }));
        view.rows = [{ name: "Ann", dose: 6, route: "oral" }];
        expect(document.activeElement).toBe(editor());
        expect(editor()!.value).toBe("Beatrice");
        expect(editor()!.selectionStart).toBe(3);
        const before = editor();
        key(editor()!, { key: "Enter" });
        expect(editor()).toBe(before);
        // Rows that arrive during the save draw it as busy too.
        view.rows = [{ name: "Ann", dose: 7, route: "oral" }];
        expect(cell(0).getAttribute("aria-busy")).toBe("true");
        expect(editor()!.readOnly).toBe(true);
        await answer("reject");
        expect(cell(0).hasAttribute("aria-busy")).toBe(false);
        expect(editor()!.readOnly).toBe(false);
        expect(document.activeElement).toBe(editor());
    });

    test("§8.172 a choice made in a select while its save runs is put back", async () => {
        const options = [
            { id: "a", label: "A" },
            { id: "b", label: "B" },
        ];
        show({
            columns: [{ id: "s", header: "S", type: "select", editable: true, options }],
            rows: [{ s: "a" }],
            onCellEdit: () => new Promise(() => {}),
        });
        key(cell(0), { key: "F2" });
        const select = () => document.querySelector<HTMLSelectElement>("select")!;
        set(select(), "change", "b");
        key(select(), { key: "Enter" });
        expect(select().getAttribute("aria-disabled")).toBe("true");
        set(select(), "change", "a");
        expect(select().value).toBe("b");
    });

    test("§8.170 new rows set at once by onCellEdit do not leave a radio cell busy", async () => {
        const grid = show({
            columns: COLS,
            rows: [{ name: "Ann", route: "oral" }],
            onCellEdit: (edit) => void (grid.rows = [{ name: "Ann", route: edit.value }]),
        });
        radioIn(cell(2), "IV").click();
        expect(cell(2).hasAttribute("aria-busy")).toBe(false);
        expect(radioIn(cell(2), "IV").checked).toBe(true);
    });

    test("§8.173 what a failed radio choice says is still there when new rows arrive", async () => {
        const { answer, view } = mount();
        radioIn(cell(2), "IV").click();
        await answer("reject", "Taken by another ward");
        view.rows = [{ name: "Ann", dose: 6, route: "oral" }];
        expect(cell(2).querySelector(".data-grid-cell-error")!.textContent).toBe(
            "Taken by another ward",
        );
    });
});
