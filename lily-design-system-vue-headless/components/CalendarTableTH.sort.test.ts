import { describe, expect, test, vi } from "vitest";
import { render } from "@testing-library/vue";

import CalendarTableTH from "./CalendarTableTH.vue";

function header(props: Record<string, unknown>) {
    const table = document.createElement("table");
    const tr = table.createTHead().insertRow();
    document.body.appendChild(table);
    render(CalendarTableTH, { props, container: tr, slots: { default: "Name" } });
    return tr.querySelector("th")!;
}

describe("CalendarTableTH sorting", () => {
    test("is not sortable unless asked, and sort alone adds no button", () => {
        const plain = header({});
        expect(plain.hasAttribute("aria-sort")).toBe(false);
        expect(plain.querySelector("button")).toBeNull();
        const sorted = header({ sort: "descending", sortOrder: 2 });
        expect(sorted.getAttribute("aria-sort")).toBe("descending");
        expect(sorted.getAttribute("data-sort-order")).toBe("2");
        expect(sorted.querySelector("button")).toBeNull();
    });

    test("a sort listener adds a button that asks for the next direction", () => {
        const onSort = vi.fn();
        const button = header({ sort: "ascending", onSort }).querySelector("button")!;
        expect(button.type).toBe("button");
        expect(button.className).toBe("calendar-table-th-sort-button");
        button.click();
        expect(onSort).toHaveBeenCalledWith("descending");
        expect(header({ onSort }).getAttribute("aria-sort")).toBe("none");
    });
});
