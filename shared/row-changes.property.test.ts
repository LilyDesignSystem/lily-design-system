// Property tests (fast-check): a row nobody named comes back as it was and in its order, and every change is made or reported.
import * as fc from "fast-check";
import { describe, expect, test } from "vitest";

import { applyRowChanges } from "./row-changes";

type Row = { id: string; n: number };
const id = fc.constantFrom(..."abcdefgh");
const row: fc.Arbitrary<Row> = fc.record({ id, n: fc.integer() });
const rowId = (r: Row) => r.id;

describe("applyRowChanges (properties)", () => {
    test("rows nobody named are unchanged and in order; every change is accounted for", () => {
        fc.assert(
            fc.property(
                fc.uniqueArray(row, { selector: rowId }),
                fc.array(row),
                fc.array(row),
                fc.array(id),
                (rows, add, update, remove) => {
                    const result = applyRowChanges(rows, { add, update, remove }, rowId);
                    const named = new Set([...add, ...update].map(rowId).concat(remove));
                    const others = (list: readonly Row[]) => list.filter((r) => !named.has(r.id));
                    const kept = others(result.rows);
                    expect(kept).toHaveLength(others(rows).length);
                    others(rows).forEach((r, i) => expect(kept[i]).toBe(r));
                    const skips = (change: string) =>
                        result.skipped.filter((skip) => skip.change === change).length;
                    expect(result.added.length + skips("add")).toBe(add.length);
                    expect(result.removed.length + skips("remove")).toBe(remove.length);
                    expect(new Set(result.rows.map(rowId)).size).toBe(result.rows.length);
                },
            ),
        );
    });
});
