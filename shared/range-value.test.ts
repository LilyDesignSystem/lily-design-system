// @vitest-environment jsdom
import { expect, test, vi } from "vitest";
import { nativeRangeValue, rangeLimits, rangeValue } from "./range-value";

test("a reversed scale has a single position and nonfinite limits use the control's defaults", () => {
    expect(rangeLimits(70, 10)).toEqual({ min: 70, max: 70 });
    expect(rangeLimits(NaN, Infinity)).toEqual({ min: 0, max: 100 });
    expect(rangeLimits(-Infinity, NaN, 360)).toEqual({ min: 0, max: 360 });
    expect(rangeValue(-20, -10, 10)).toBe(-10);
    expect(rangeValue(11, -10, 10)).toBe(10);
    expect(rangeValue(NaN, -20, 30)).toBe(5);
    expect(rangeValue(Infinity, Number.MAX_VALUE, Number.MAX_VALUE)).toBe(Number.MAX_VALUE);
});

test("a range binding reads the browser's actual position and avoids redundant writes", () => {
    const field = document.createElement("input");
    field.type = "range";
    field.value = "20";
    const write = vi.spyOn(field, "value", "set");
    expect(nativeRangeValue(field, 20, 0, 100)).toBe(20);
    expect(write).not.toHaveBeenCalled();
    field.max = "40";
    expect(nativeRangeValue(field, 80, 0, 40)).toBe(40);
    expect(write).toHaveBeenCalledExactlyOnceWith("40");
    expect(nativeRangeValue(field, NaN, 0, 40)).toBe(20);
});
