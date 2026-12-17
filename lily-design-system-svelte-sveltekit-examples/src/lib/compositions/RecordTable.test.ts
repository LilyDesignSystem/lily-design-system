import { render, screen } from "@testing-library/svelte";
import { afterEach, describe, expect, test, vi } from "vitest";
import { flushSync } from "svelte";

import RecordTable from "./RecordTable.svelte";

// RecordTable renders one form of the records, never both (tasks.md P96-T36): with no stylesheet a page used to show
// every record twice, once in the table and once in the cards.

const columns = [
    { key: "roadmap", label: "Roadmap" },
    { key: "lead", label: "Lead" },
];
const rows = [
    { id: "rm-101", cells: { roadmap: "Cancer services", lead: "Alys Morgan" }, href: "#rm-101" },
    { id: "rm-102", cells: { roadmap: "Dental services", lead: "Sam Jones" }, href: "#rm-102" },
];

// jsdom has no layout: a ResizeObserver stand-in whose callback the test drives with an inline size.
let observed: { callback: ResizeObserverCallback; node: Element }[] = [];
class FakeResizeObserver {
    constructor(private callback: ResizeObserverCallback) {}
    observe(node: Element) {
        observed.push({ callback: this.callback, node });
    }
    unobserve() {}
    disconnect() {
        observed = observed.filter((o) => o.callback !== this.callback);
    }
}
function resize(inlineSize: number) {
    for (const { callback, node } of observed) {
        callback(
            [
                {
                    target: node,
                    contentBoxSize: [{ inlineSize, blockSize: 100 }],
                    contentRect: { width: inlineSize },
                } as unknown as ResizeObserverEntry,
            ],
            {} as ResizeObserver,
        );
    }
    flushSync();
}

afterEach(() => {
    vi.unstubAllGlobals();
    observed = [];
});

const tables = () => document.querySelectorAll(".record-table table");
const cardLists = () => document.querySelectorAll(".record-table .record-table-cards");

describe("RecordTable", () => {
    test('view="table" renders the table alone and observes nothing', () => {
        vi.stubGlobal("ResizeObserver", FakeResizeObserver);
        render(RecordTable, { props: { label: "Roadmap leads", columns, rows, view: "table" } });
        expect(tables()).toHaveLength(1);
        expect(cardLists()).toHaveLength(0);
        expect(screen.getAllByText("Cancer services")).toHaveLength(1);
        expect(observed).toHaveLength(0);
        expect(document.querySelector(".record-table")!.getAttribute("data-view")).toBe("table");
    });

    test('view="cards" renders the cards alone', () => {
        vi.stubGlobal("ResizeObserver", FakeResizeObserver);
        render(RecordTable, { props: { label: "Roadmap leads", columns, rows, view: "cards" } });
        expect(tables()).toHaveLength(0);
        expect(cardLists()).toHaveLength(1);
        expect(screen.getAllByText("Cancer services")).toHaveLength(1);
    });

    test("with no view, the space given picks one form, from tableFrom rem, and changes it on resize", () => {
        vi.stubGlobal("ResizeObserver", FakeResizeObserver);
        render(RecordTable, { props: { label: "Roadmap leads", columns, rows } });
        // Before a measurement (jsdom's 0 width): the narrow form.
        expect(tables()).toHaveLength(0);
        expect(cardLists()).toHaveLength(1);
        resize(40 * 16);
        expect(tables()).toHaveLength(1);
        expect(cardLists()).toHaveLength(0);
        resize(40 * 16 - 1);
        expect(tables()).toHaveLength(0);
        expect(cardLists()).toHaveLength(1);
        expect(screen.getAllByText("Dental services")).toHaveLength(1);
    });

    test("focus on a row's link moves to the same row's link in the other form", async () => {
        vi.stubGlobal("ResizeObserver", FakeResizeObserver);
        render(RecordTable, { props: { label: "Roadmap leads", columns, rows } });
        resize(1000);
        screen.getByRole("link", { name: "Dental services" }).focus();
        resize(300);
        await vi.waitFor(() => {
            const active = document.activeElement as HTMLAnchorElement;
            expect(active.closest(".record-table-card")).not.toBeNull();
            expect(active.getAttribute("href")).toBe("#rm-102");
        });
    });
});
