// @vitest-environment jsdom
import { expect, test, vi } from "vitest";
import {
    rangePair,
    rangePercent,
    steppedRangeValue,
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

test("angle steps start at the minimum and ties choose the higher available step", () => {
    expect(steppedRangeValue(187.5, 0, 360, 15)).toBe(195);
    expect(steppedRangeValue(-22.5, -90, 90, 15)).toBe(-15);
    expect(steppedRangeValue(89, 10, 180, 15)).toBe(85);
    expect(steppedRangeValue(180, 10, 180, 15)).toBe(175);
    expect(steppedRangeValue(0.29, 0, 0.29, 0.01)).toBe(0.29);
    expect(steppedRangeValue(1.005, 0, 2, 0.01)).toBe(1.01);
    expect(steppedRangeValue(0.3, 0, 0.3, 0.1)).toBe(0.3);
    expect(steppedRangeValue(0.15, 0, 1, 0.1)).toBe(0.2);
    expect(steppedRangeValue(3e-7, 1e-7, 1e-6, 1e-7)).toBe(3e-7);
    expect(steppedRangeValue(NaN, 0, 360, 0)).toBe(180);
    expect(steppedRangeValue(40.5, 0, 360, Infinity)).toBe(41);
    expect(steppedRangeValue(2, 0, 4, 1e-110)).toBe(2);
    expect(steppedRangeValue(1, 0, 4, 10)).toBe(0);
});

test("a negative origin cannot turn a value below a midpoint into a tie", () => {
    expect(steppedRangeValue(0.49999999999999994, -1, 10, 1)).toBe(0);
    expect(steppedRangeValue(0.49, -1e15, 5, 1)).toBe(0);
    expect(steppedRangeValue(0.5, -1e15, 5, 1)).toBe(1);
    expect(steppedRangeValue(-1.5150000000000001, -10.1, 13.13, 1.01)).toBe(-2.02);
    expect(steppedRangeValue(0.000014999999999999999, -1e-5, 4e-5, 1e-5)).toBe(1e-5);
    expect(steppedRangeValue(-0.5000000000000001, -10, 10, 1)).toBe(-1);
    expect(steppedRangeValue(0.14999999999999997, -90, 90, 0.1)).toBe(0.1);
    expect(steppedRangeValue(0.15, -90, 90, 0.1)).toBe(0.2);
});

test("the last step stays on the scale when the maximum just misses it", () => {
    expect(steppedRangeValue(2, -1, 0.9999999999999999, 1)).toBe(0);
    expect(steppedRangeValue(14, -10.1, 13.129999999999999, 1.01)).toBe(12.12);
    expect(steppedRangeValue(3, -1e15, 2.99, 1)).toBe(2);
    expect(steppedRangeValue(-0.1, -10, -0.10000000000000002, 0.1)).toBe(-0.2);
});

test("rangePercent is the position within the range, and undefined with no value", () => {
    expect(rangePercent(4, 0, 6)).toBe(66.6667);
    expect(rangePercent("30", "20", "60")).toBe(25);
    expect(rangePercent(150, 0, 100)).toBe(100);
    expect(rangePercent(5, 5, 5)).toBe(0);
    expect(rangePercent(undefined, 0, 100)).toBeUndefined();
    expect(rangePercent(null, 0, 100)).toBeUndefined();
    expect(rangePercent("many", 0, 100)).toBeUndefined();
});
