import { expect, test } from "vitest";
import { rangeValue } from "./progress-value";

test("progress preserves finite ranges, including zero, fractional and string attributes", () => {
    expect(rangeValue(0)).toBe(0);
    expect(rangeValue(" -2.5 ")).toBe(-2.5);
    expect(rangeValue("1e2")).toBe(100);
    for (const value of ["", " ", "6px", "Infinity", NaN, Infinity, -Infinity])
        expect(rangeValue(value)).toBeUndefined();
});
