// Server mode (Svelte spec §8.180 to §8.183, tasks.md P88-T1b): the application's server filters, sorts and pages; the grid only asks.
import { readFileSync } from "node:fs";
import Alpine from "alpinejs";
import { afterEach, beforeAll, describe, expect, test } from "vitest";

import lilyDataGrid, { createDataGrid } from "./index.js";
import type { DataGridOptions } from "./index.js";

const SNIPPET = readFileSync("snippet.html", "utf8");
const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
// In an order no client sort would give, so a grid that sorts them shows it.
const PAGE = [
    { id: "c", name: "Cai", ward: 2 },
    { id: "a", name: "Ann", ward: 3 },
    { id: "b", name: "Bea", ward: 1 },
];
const base: DataGridOptions = {
    columns: [
        { id: "name", header: "Name", sortable: true },
        { id: "ward", header: "Ward", sortable: true },
    ],
    rows: PAGE,
    rowId: "id",
    processing: "server",
    totalRows: 40,
    pageSize: 3,
    labels: {
        grid: "Patients",
        search: "Search",
        previousPage: "Previous",
        nextPage: "Next",
        pageStatus: (page, count, rows) => `Page ${page} of ${count} (${rows} rows)`,
        filterAnnouncement: (n) => `${n} match`,
        selectAll: "Select these",
        selectRow: (name) => `Select ${name}`,
    },
};
type State = ReturnType<typeof createDataGrid>;
const root = () => document.querySelector<HTMLElement>(".data-grid")!;
const state = () => Alpine.$data(root()) as State;
const names = () =>
    [...document.querySelectorAll("tbody tr")].map(
        (tr) => tr.textContent!.match(/Cai|Ann|Bea/)![0],
    );
const status = () => document.querySelector(".data-grid-status")!.textContent;
const pager = () => document.querySelector(".data-grid-pager-status")!.textContent;
const table = () => document.querySelector("[role=grid]")!;
const type = async (value: string) => {
    const search = document.querySelector<HTMLInputElement>(".data-grid-search")!;
    search.value = value;
    search.dispatchEvent(new Event("input", { bubbles: true }));
    await tick();
};
const change = async (next: Partial<State>) => {
    Object.assign(state(), next);
    await tick();
};
let sent: [string, unknown][] = [];

beforeAll(() => {
    Alpine.plugin(lilyDataGrid);
    Alpine.start();
});
afterEach(async () => {
    document.body.innerHTML = "";
    await tick();
});

async function mount(extra: Partial<DataGridOptions> = {}) {
    (window as unknown as { gridOptions: DataGridOptions }).gridOptions = { ...base, ...extra };
    document.body.innerHTML = SNIPPET;
    await tick();
    await tick();
    sent = [];
    for (const name of ["lily:sort", "lily:filter", "lily:page"])
        root().addEventListener(name, (event) => sent.push([name, (event as CustomEvent).detail]));
}

describe("the grid asks and does not do the work (§8.180)", () => {
    test("a sort is sent and leaves the row order alone", async () => {
        await mount();
        document.querySelector<HTMLElement>(".data-grid-sort")!.click();
        await tick();
        expect(sent).toEqual([["lily:sort", { sort: [{ id: "name", dir: "asc" }] }]]);
        expect(document.querySelector("th[scope=col]")!.getAttribute("aria-sort")).toBe(
            "ascending",
        );
        expect(names()).toEqual(["Cai", "Ann", "Bea"]);
    });

    test("a search is sent and hides nothing", async () => {
        await mount();
        await type("z");
        expect(sent).toEqual([["lily:filter", { filter: "z" }]]);
        expect(names()).toEqual(["Cai", "Ann", "Bea"]);
    });

    test("new rows are shown at once, in the order given: hold() does nothing", async () => {
        await mount();
        state().hold();
        await change({ rows: [PAGE[1], PAGE[2], PAGE[0]] });
        expect(names()).toEqual(["Ann", "Bea", "Cai"]);
    });

    test("the selected rows are exported in the server's order", async () => {
        await mount({ exportScope: "selected", selectionMode: "multiple" });
        await change({ sort: [{ id: "name", dir: "asc" }], selected: ["a", "c"] });
        expect(state().exportTable().rows).toEqual([
            ["Cai", "2"],
            ["Ann", "3"],
        ]);
    });
});

describe("the whole set is counted, not the page (§8.181)", () => {
    test("aria-rowcount and the pager come from totalRows, and rows are numbered from their page", async () => {
        await mount();
        await change({ page: 2 });
        expect(table().getAttribute("aria-rowcount")).toBe("41");
        expect(pager()).toBe("Page 3 of 14 (40 rows)");
        expect(names()).toEqual(["Cai", "Ann", "Bea"]);
        const numbers = [...document.querySelectorAll("tbody tr")].map((tr) =>
            tr.getAttribute("aria-rowindex"),
        );
        expect(numbers).toEqual(["8", "9", "10"]);
    });

    test("a page longer than pageSize is shown whole", async () => {
        await mount({ pageSize: 2 });
        expect(names()).toEqual(["Cai", "Ann", "Bea"]);
    });

    test("with no total, the rows are all the server found and the grid pages them", async () => {
        await mount({ totalRows: undefined, pageSize: 2 });
        expect(names()).toEqual(["Cai", "Ann"]);
        expect(table().getAttribute("aria-rowcount")).toBe("4");
        state().goto(1);
        await tick();
        expect(names()).toEqual(["Bea"]);
    });

    test("in the grid's own mode totalRows changes nothing", async () => {
        await mount({ processing: "client", totalRows: 400 });
        expect(table().getAttribute("aria-rowcount")).toBe("4");
    });

    test("a row on a later page is selected by its own id", async () => {
        await mount({ selectionMode: "multiple" });
        await change({ page: 2 });
        document.querySelectorAll<HTMLElement>("tbody input")[1].click();
        expect([...state().selected]).toEqual(["a"]);
    });
});

describe("what is announced, and sent (§8.182, §8.183)", () => {
    test("a search says nothing of the old rows, and gives the count when the new ones arrive", async () => {
        await mount();
        await type("a");
        expect(status()).toBe("");
        await change({ busy: true });
        expect(table().getAttribute("aria-busy")).toBe("true");
        expect(status()).toBe("");
        await change({ rows: [PAGE[1]], totalRows: 1, busy: false });
        expect(table().hasAttribute("aria-busy")).toBe(false);
        expect(status()).toBe("Page 1 of 1 (1 rows)");
        // A refresh nobody searched for.
        await change({ rows: PAGE, totalRows: 40 });
        expect(status()).toBe("Page 1 of 1 (1 rows)");
    });

    test("nothing is said while loading, or when loading fails", async () => {
        await mount();
        await type("a");
        await change({ busy: true, totalRows: 5 });
        expect(status()).toBe("");
        await change({ busy: false, failed: "Not loaded" });
        expect(status()).toBe("");
        await change({ failed: "" });
        expect(status()).toBe("Page 1 of 2 (5 rows)");
    });

    test("the same rows are an answer once loading ends, but a new array of them is not", async () => {
        await mount();
        await type("a");
        await change({ rows: [...PAGE] });
        expect(status()).toBe("");
        await change({ busy: true });
        await change({ busy: false });
        expect(status()).toBe("Page 1 of 14 (40 rows)");
    });

    test("rows that arrive with no search asked for are not announced", async () => {
        await mount();
        await change({ rows: [PAGE[1]], totalRows: 1 });
        expect(status()).toBe("");
    });

    test("a listener may answer at once", async () => {
        await mount();
        root().addEventListener("lily:filter", () =>
            Object.assign(state(), { rows: [PAGE[1]], totalRows: 1 }),
        );
        await type("a");
        expect(status()).toBe("Page 1 of 1 (1 rows)");
    });

    test("a search and a sort return to the first page and say so, once", async () => {
        await mount();
        await change({ page: 3 });
        await type("a");
        await type("an");
        expect(sent.filter(([name]) => name === "lily:page")).toEqual([["lily:page", { page: 0 }]]);
        sent = [];
        await change({ page: 3 });
        state().toggleSort(state().columns[0]);
        state().toggleSort(state().columns[0]);
        expect(sent.filter(([name]) => name === "lily:page")).toEqual([["lily:page", { page: 0 }]]);
    });
});

test("the grid's own pages number their rows from the whole set too", async () => {
    await mount({ processing: "client", totalRows: undefined, pageSize: 2 });
    await change({ page: 1 });
    expect(document.querySelector("tbody tr")!.getAttribute("aria-rowindex")).toBe("4");
});
