// @vitest-environment jsdom
import { expect, test, vi } from "vitest";
import {
    rangePair,
    nativeRangePair,
    nativeRangeValue,
    rangeLimits,
    rangeValue,
} from "./range-value";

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

test("two thumbs share ordered defaults and clamp against the browser's rounded position", () => {
    const limits = rangeLimits(0, 100);
    expect(rangePair(70, 30, limits)).toEqual({ low: 30, high: 30 });
    expect(rangePair(-5, Infinity, limits)).toEqual({ low: 0, high: 50 });
    const lower = document.createElement("input");
    const upper = document.createElement("input");
    lower.type = upper.type = "range";
    vi.spyOn(upper, "valueAsNumber", "get").mockReturnValue(40);
    expect(nativeRangePair(lower, upper, 42, 43, limits)).toEqual({ low: 40, high: 40 });
    expect(lower.value).toBe("40");
});
