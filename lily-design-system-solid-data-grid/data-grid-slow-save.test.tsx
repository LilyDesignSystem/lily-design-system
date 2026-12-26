import { cleanup, fireEvent, render, within } from "./test-utils";
import { createSignal, flush } from "solid-js";
import { afterEach, describe, expect, test, vi } from "vitest";

import DataGrid from "./DataGrid";
import type { DataGridColumn, DataGridLabels } from "./DataGrid";
import { resetDevWarnings } from "./dev-warning";

afterEach(cleanup);

// A save that can fail (§8.170–§8.173, tasks.md P89-T1): an edit handed to the consumer is certain only once its promise resolves.
// The real-browser check is the Svelte package's e2e/slow-save.spec.ts.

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
                return void setShown(rows);
            }),
        );
        const [shown, setShown] = createSignal(rows);
        const view = render(() => (
            <DataGrid
                label="G"
                columns={COLS}
                rows={shown()}
                onCellEdit={onCellEdit}
                labels={labels}
                warnMissingLabels={false}
            />
        ));
        const answer = async (how: "resolve" | "reject", reason?: unknown) => {
            pending.shift()![how](reason);
            await new Promise((resolve) => setTimeout(resolve));
            flush();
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
        render(() => (
            <DataGrid
                label="G"
                columns={COLS}
                rows={[{ name: "Ann" }]}
                onCellEdit={onCellEdit}
                warnMissingLabels={false}
            />
        ));
        await type(0, "Bea");
        expect(onCellEdit).toHaveBeenCalledTimes(1);
        expect(editor()).toBeNull();
    });

    test("§8.170 the focus goes back to the cell when the save succeeds but brings no new rows", async () => {
        let done = () => {};
        const onCellEdit = () => new Promise<void>((resolve) => (done = resolve));
        render(() => (
            <DataGrid
                label="G"
                columns={COLS}
                rows={[{ name: "Ann" }]}
                onCellEdit={onCellEdit}
                warnMissingLabels={false}
            />
        ));
        await type(0, "Bea");
        done();
        await new Promise((resolve) => setTimeout(resolve));
        flush();
        expect(editor()).toBeNull();
        expect(document.activeElement).toBe(cell(0));
    });
});
