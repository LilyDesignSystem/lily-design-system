// @vitest-environment jsdom
/* What a movable header says about its keys (spec §8.174–§8.175, tasks.md P89-T2). */
import { beforeEach, describe, expect, test } from "vitest";

import { DataGrid, type DataGridColumn, type DataGridLabels } from "./data-grid.js";

if (!customElements.get("data-grid")) customElements.define("data-grid", DataGrid);
beforeEach(() => document.body.replaceChildren());

const cols: DataGridColumn[] = [
    { id: "a", header: "A", movable: true },
    { id: "b", header: "B", movable: true },
    { id: "c", header: "C" },
];
const labels: DataGridLabels = {
    columnMoveAnnouncement: (h, p, n) => `${h} is column ${p} of ${n}`,
    columnMoveHint: "Alt and an arrow key",
    columnMoveBlocked: (h) => `${h} is at the end`,
    rollupDescription: () => "A sum",
};

function show(props: Partial<DataGrid>): void {
    const grid = document.createElement("data-grid") as DataGrid;
    grid.setAttribute("label", "G");
    Object.assign(grid, {
        warnMissingLabels: false,
        rows: [{ a: 1, b: 2, c: 3 }],
        labels,
        ...props,
    });
    document.body.replaceChildren(grid);
}
const heads = () => Array.from(document.querySelectorAll<HTMLElement>("thead th"));
const described = (th: HTMLElement) =>
    (th.getAttribute("aria-describedby") ?? "")
        .split(" ")
        .filter(Boolean)
        .map((id) => document.getElementById(id)!.textContent);

describe("DataGrid — the keys that move a column (§8.174–§8.175)", () => {
    test("§8.174 a movable header says which keys move it, in words that are not on screen", () => {
        const columns: DataGridColumn[] = [
            cols[0],
            { ...cols[1], type: "rollup", aggregate: "sum" },
            cols[2],
        ];
        show({ columns });
        expect(heads().map(described)).toEqual([
            ["Alt and an arrow key"],
            ["A sum", "Alt and an arrow key"],
            [],
        ]);
        expect(document.getElementById(heads()[0].getAttribute("aria-describedby")!)!.hidden).toBe(
            true,
        );
        // The keys do nothing in a plain table, or with one column, so neither says they do.
        show({ columns, mode: "table" });
        expect(heads().map(described)).toEqual([[], ["A sum"], []]);
        show({ columns: [cols[0]] });
        expect(heads().map(described)).toEqual([[]]);
    });

    test("§8.175 Alt+Arrow at either end says that the column cannot move further", () => {
        show({ columns: cols });
        const header = () => heads().find((th) => th.textContent === "A")!;
        const press = (key: string) =>
            header().dispatchEvent(
                new KeyboardEvent("keydown", {
                    key,
                    altKey: true,
                    bubbles: true,
                    cancelable: true,
                }),
            );
        const status = () => document.querySelector("[aria-live]")!.textContent;
        header().focus();
        press("ArrowLeft");
        expect(status()).toBe("A is at the end");
        expect(heads().map((th) => th.textContent)).toEqual(["A", "B", "C"]);
        for (const says of ["A is column 2 of 3", "A is column 3 of 3", "A is at the end"]) {
            press("ArrowRight");
            expect(status()).toBe(says);
        }
        expect(document.activeElement).toBe(header());
    });
});
