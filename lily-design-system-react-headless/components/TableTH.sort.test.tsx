import { describe, expect, test, vi } from "vitest";
import { render } from "@testing-library/react";

import TableTH from "./TableTH";

const row = (cell: React.ReactNode) => (
    <table>
        <thead>
            <tr>{cell}</tr>
        </thead>
    </table>
);

describe("TableTH sorting", () => {
    test("is not sortable unless asked", () => {
        const { container } = render(row(<TableTH>Name</TableTH>));
        expect(container.querySelector("th")!.hasAttribute("aria-sort")).toBe(false);
        expect(container.querySelector("button")).toBeNull();
    });

    test("sort and sortOrder mark the column without a button", () => {
        const { container } = render(
            row(
                <TableTH
                    sort="descending"
                    sortOrder={2}
                />,
            ),
        );
        const th = container.querySelector("th")!;
        expect(th.getAttribute("aria-sort")).toBe("descending");
        expect(th.getAttribute("data-sort-order")).toBe("2");
        expect(th.querySelector("button")).toBeNull();
    });

    test("onSort adds a button that asks for the next direction", () => {
        const onSort = vi.fn();
        const header = (sort?: "none" | "ascending" | "descending") =>
            row(
                <TableTH
                    sort={sort}
                    onSort={onSort}
                >
                    Name
                </TableTH>,
            );
        const { container, rerender } = render(header());
        const th = container.querySelector("th")!;
        expect(th.getAttribute("aria-sort")).toBe("none");
        const button = th.querySelector("button")!;
        expect(button.type).toBe("button");
        expect(button.className).toBe("table-th-sort-button");
        for (const [sort, next] of [
            ["none", "ascending"],
            ["ascending", "descending"],
            ["descending", "none"],
        ] as const) {
            rerender(header(sort));
            button.click();
            expect(onSort).toHaveBeenLastCalledWith(next);
        }
    });
});
