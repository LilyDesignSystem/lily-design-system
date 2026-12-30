import { describe, expect, test, vi } from "vitest";
import { render } from "@solidjs/testing-library";

import CalendarTableTH from "./CalendarTableTH";

const header = (props: Record<string, unknown>) =>
    render(() => (
        <table>
            <thead>
                <tr>
                    <CalendarTableTH {...props}>Name</CalendarTableTH>
                </tr>
            </thead>
        </table>
    )).container.querySelector("th")!;

describe("CalendarTableTH sorting", () => {
    test("is not sortable unless asked, and sort alone adds no button", () => {
        expect(header({}).hasAttribute("aria-sort")).toBe(false);
        const sorted = header({ sort: "descending", sortOrder: 2 });
        expect(sorted.getAttribute("aria-sort")).toBe("descending");
        expect(sorted.getAttribute("data-sort-order")).toBe("2");
        expect(sorted.querySelector("button")).toBeNull();
    });

    test("onSort adds a button that asks for the next direction", () => {
        const onSort = vi.fn();
        const button = header({ sort: "ascending", onSort }).querySelector("button")!;
        expect(button.type).toBe("button");
        expect(button.className).toBe("calendar-table-th-sort-button");
        button.click();
        expect(onSort).toHaveBeenCalledWith("descending");
        expect(header({ onSort }).getAttribute("aria-sort")).toBe("none");
    });
});
