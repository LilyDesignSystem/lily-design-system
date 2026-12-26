// The facets of a column as the choices of the filter helper. Its own file: a data grid has no filter model to test against.
import { describe, expect, test } from "vitest";

import type { TypedColumn } from "./cell-types";
import { columnFacets } from "./column-facets";
import { createGroup, createRule, toPredicate, type FilterField } from "./filter-model";

describe("columnFacets — as choices in the filter helper", () => {
    test("choosing a value leaves as many rows as its count says", () => {
        const options = [{ id: "h", label: "High" }];
        const columns: [TypedColumn, unknown[]][] = [
            [{ id: "v" }, ["b", "a", "B", "b", "", null, 1, "1", true]],
            [{ id: "v", type: "number" }, [1.5, -2, 1.5, null]],
            [{ id: "v", type: "date" }, ["2026-03-01", "2026-03-01", "2025-01-01", ""]],
            [{ id: "v", type: "select", options }, ["h", "gone", "h", undefined]],
            [{ id: "v", type: "link" }, ["/a", "/b", "/a"]],
        ];
        for (const [column, held] of columns) {
            const rows = held.map((v) => ({ v }));
            const { values, empty } = columnFacets(rows, column, "en");
            const fields: FilterField[] = [
                { id: "v", label: "V", type: "select", options: values },
            ];
            const left = (operator: "in" | "is-empty", value?: unknown) =>
                rows.filter(
                    toPredicate(
                        createGroup("and", [{ ...createRule(fields, "v"), operator, value }]),
                        fields,
                    ),
                ).length;
            expect(values.length).toBeGreaterThan(1);
            for (const { id, count } of values) expect(left("in", [id])).toBe(count);
            expect(left("is-empty")).toBe(empty);
        }
    });
});
