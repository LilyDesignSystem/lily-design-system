import { describe, expect, test, vi } from "vitest";
import { render } from "@testing-library/svelte";

import Subject from "./CalendarTableTH.svelte";

function renderInRow(props: Record<string, unknown>) {
    const container = document.createElement("div");
    const table = document.createElement("table");
    const thead = document.createElement("thead");
    const tr = document.createElement("tr");
    thead.appendChild(tr);
    table.appendChild(thead);
    container.appendChild(table);
    document.body.appendChild(container);
    const result = render(Subject, { props, target: tr });
    return { ...result, container };
}

describe("CalendarTableTH", () => {
    test("renders a th element", () => {
        renderInRow({});
        const th = document.querySelector("th");
        expect(th).toBeTruthy();
    });

    test("defaults scope to col", () => {
        renderInRow({});
        const th = document.querySelector("th");
        expect(th?.getAttribute("scope")).toBe("col");
    });

    test("supports colspan attribute", () => {
        renderInRow({ colspan: 5 });
        const th = document.querySelector("th");
        expect(th?.getAttribute("colspan")).toBe("5");
    });

    test("has no colspan by default", () => {
        renderInRow({});
        const th = document.querySelector("th");
        expect(th?.getAttribute("colspan")).toBeNull();
    });

    test("passes through attributes", () => {
        renderInRow({ "data-testid": "th" });
        const th = document.querySelector("th");
        expect(th?.getAttribute("data-testid")).toBe("th");
    });

    test("is not sortable unless asked", () => {
        renderInRow({});
        const th = document.querySelector("th:last-of-type");
        expect(th?.hasAttribute("aria-sort")).toBe(false);
        expect(th?.querySelector("button")).toBeNull();
    });

    test("sort sets aria-sort and sortOrder sets data-sort-order, without a button", () => {
        const { container } = renderInRow({ sort: "descending", sortOrder: 2 });
        const th = container.querySelector("th")!;
        expect(th.getAttribute("aria-sort")).toBe("descending");
        expect(th.getAttribute("data-sort-order")).toBe("2");
        expect(th.querySelector("button")).toBeNull();
    });

    test("onsort adds a button that asks for the next direction", async () => {
        const onsort = vi.fn();
        const { container, rerender } = renderInRow({ onsort });
        const th = container.querySelector("th")!;
        const button = th.querySelector("button")!;
        expect(button.type).toBe("button");
        expect(button.className).toBe("calendar-table-th-sort-button");
        expect(th.getAttribute("aria-sort")).toBe("none");

        for (const [sort, next] of [
            ["none", "ascending"],
            ["ascending", "descending"],
            ["descending", "none"],
        ] as const) {
            await rerender({ sort, onsort });
            expect(th.getAttribute("aria-sort")).toBe(sort);
            button.click();
            expect(onsort).toHaveBeenLastCalledWith(next);
        }
    });
});
