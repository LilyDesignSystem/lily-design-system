// A row's date may be a `Date`, as the data grid allows, and not only ISO text (tasks.md P88-T4c).
import { describe, expect, test } from "vitest";

import {
    createGroup,
    toPredicate,
    type FilterFieldType,
    type FilterOperator,
} from "./filter-model";

const passes = (
    type: FilterFieldType,
    cell: unknown,
    operator: FilterOperator,
    value?: unknown,
    value2?: unknown,
) =>
    toPredicate(
        createGroup("and", [{ type: "rule", id: "r", field: "d", operator, value, value2 }]),
        [{ id: "d", label: "D", type }],
    )({ d: cell });

const RULES: [FilterOperator, string?, string?][] = [
    ["equals", "2026-03-01"],
    ["not-equals", "2026-03-01"],
    ["gt", "2026-03-01"],
    ["gte", "2026-03-01"],
    ["lt", "2026-03-01"],
    ["lte", "2026-03-01"],
    ["between", "2026-02-01", "2026-03-01"],
    ["not-between", "2026-02-01", "2026-03-01"],
    ["is-empty"],
    ["is-not-empty"],
];

describe.each(["date", "partial-date"] as const)("a %s field over Date cells (P88-T4c)", (type) => {
    test.each(["2025-12-31", "2026-02-10", "2026-03-01", "2026-03-02", "0099-01-01"])(
        "%s gives the same rows as a Date as it does as text",
        (day) => {
            const at = (time: string) => new Date(`${day}T${time}Z`);
            for (const [operator, value, value2] of RULES) {
                const asText = passes(type, day, operator, value, value2);
                for (const cell of [at("00:00:00.000"), at("23:59:59.999")])
                    expect([operator, passes(type, cell, operator, value, value2)]).toEqual([
                        operator,
                        asText,
                    ]);
            }
        },
    );

    test("an invalid Date is no value", () => {
        const invalid = new Date(Number.NaN);
        for (const [operator, value, value2] of RULES)
            expect([operator, passes(type, invalid, operator, value, value2)]).toEqual([
                operator,
                passes(type, null, operator, value, value2),
            ]);
        expect(passes(type, invalid, "is-empty")).toBe(true);
    });
});

test("a Date in a field that is not a date is read as before", () => {
    const cell = new Date("2026-03-01T00:00:00Z");
    expect(passes("text", cell, "contains", String(cell).slice(0, 10))).toBe(true);
});
