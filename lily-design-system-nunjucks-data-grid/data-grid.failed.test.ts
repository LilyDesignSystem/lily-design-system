// @vitest-environment jsdom
/* Rows that could not be loaded (spec §8.156, §8.157, §8.169; tasks.md P91-T1). */
import { beforeEach, describe, expect, test } from "vitest";

import { DataGrid } from "./data-grid.js";

if (!customElements.get("data-grid")) customElements.define("data-grid", DataGrid);

const COLUMNS = [
    { id: "name", header: "Name", sortable: true },
    { id: "email", header: "Email" },
];
const ROWS = [
    { name: "Bob", email: "bob@example.com" },
    { name: "Alice", email: "alice@example.com" },
    { name: "Carol", email: "carol@example.com" },
];

let grid: DataGrid;
function mount(props: Partial<DataGrid> = {}) {
    grid = document.createElement("data-grid") as DataGrid;
    grid.setAttribute("label", "Users");
    Object.assign(grid, {
        columns: COLUMNS,
        rows: ROWS,
        labels: { search: "Search", previousPage: "Previous", nextPage: "Next" },
        ...props,
    });
    document.body.append(grid);
}
const bodyRows = () => grid.querySelectorAll(".data-table-body .data-table-row");

beforeEach(() => document.body.replaceChildren());

describe("rows that could not be loaded", () => {
    const tabbable = () =>
        grid.querySelectorAll<HTMLElement>(
            '.data-table-th[tabindex="0"], .data-table-td[tabindex="0"]',
        );

    test("§8.156, §8.157 failed replaces every row and empty, in one alert", () => {
        for (const rows of [[], ROWS]) {
            mount({ rows, empty: () => "Nobody here", failed: () => "Not loaded", pageSize: 2 });
            expect(bodyRows()).toHaveLength(1);
            expect(grid.querySelector(".data-grid-failed [role='alert']")!.textContent).toBe(
                "Not loaded",
            );
            expect(grid.querySelector(".data-grid-empty")).toBeNull();
            const table = grid.querySelector("table")!;
            expect(table.hasAttribute("data-failed")).toBe(true);
            expect(table.getAttribute("aria-rowcount")).toBe("1");
            grid.failed = undefined;
            expect(grid.querySelector("[role='alert']")).toBeNull();
            expect(grid.querySelector("table")!.hasAttribute("data-failed")).toBe(false);
            expect(bodyRows()).toHaveLength(rows.length ? 2 : 1);
            grid.remove();
        }
    });
    test("§8.169 a grid that failed keeps one tab stop, on its header row", () => {
        mount({ failed: () => "Not loaded" });
        tabbable()[0].dispatchEvent(
            new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
        );
        expect(tabbable()).toHaveLength(1);
        expect(tabbable()[0].closest("thead")).not.toBeNull();
    });
    test("§8.156 the alert stays in the document while the grid around it is drawn again", () => {
        const retry = document.createElement("button");
        mount({ failed: () => retry, pageSize: 2, scrollable: true });
        const alert = grid.querySelector("[role='alert']")!;
        const changes: MutationRecord[] = [];
        const observer = new MutationObserver((records) => changes.push(...records));
        observer.observe(alert, { childList: true, subtree: true });
        retry.focus();
        grid.filter = "ali";
        grid.caption = "People";
        grid.sort = { columnId: "name", direction: "descending" };
        expect(grid.querySelector("[role='alert']")).toBe(alert);
        expect(alert.contains(retry)).toBe(true);
        expect(document.activeElement).toBe(retry);
        expect([...changes, ...observer.takeRecords()]).toHaveLength(0);
        // Everything beside the alert is the new drawing, once.
        expect(
            grid.querySelectorAll(".data-grid, table, thead, .data-grid-status, caption"),
        ).toHaveLength(5);
        expect(grid.querySelector("caption")!.textContent).toBe("People");
        expect(grid.querySelector(".data-table-th")!.getAttribute("aria-sort")).toBe("descending");
        // A scroll region that goes away draws the grid another way; the words move with it.
        grid.scrollable = false;
        expect(grid.querySelector("[role='alert']")!.contains(retry)).toBe(true);
        grid.failed = () => "Still not loaded";
        expect(grid.querySelector("[role='alert']")!.textContent).toBe("Still not loaded");
        observer.disconnect();
    });
});
