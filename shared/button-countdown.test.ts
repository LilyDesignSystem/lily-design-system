import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { buttonCountdown } from "./button-countdown";

beforeEach(() => {
    vi.useFakeTimers();
});

afterEach(() => {
    vi.useRealTimers();
});

function setup() {
    const seconds: number[] = [];
    const activate = vi.fn();
    const timer = buttonCountdown((remaining) => seconds.push(remaining), activate);
    return { ...timer, seconds, activate };
}

test("moving a timer preserves the fractional deadline and excludes paused time", () => {
    const { start, pause, seconds, activate } = setup();
    start(2.5, false);
    vi.advanceTimersByTime(750);
    expect(seconds).toEqual([3, 2]);
    const left = pause();
    expect(left).toBe(1.75);
    expect(pause()).toBeUndefined();
    vi.advanceTimersByTime(5000);
    expect(activate).not.toHaveBeenCalled();
    start(left!, false);
    vi.advanceTimersByTime(1749);
    expect(seconds).toEqual([3, 2, 2, 1]);
    expect(activate).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(activate).toHaveBeenCalledOnce();
    expect(seconds.at(-1)).toBe(0);
});

test("a suspended tab catches up from the deadline without replaying missed seconds", () => {
    const { start, seconds, activate } = setup();
    const now = Date.now();
    start(10, false);
    vi.setSystemTime(now + 8000);
    vi.advanceTimersToNextTimer();
    expect(seconds).toEqual([10, 1]);
    vi.advanceTimersToNextTimer();
    expect(activate).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
});

test("manual activation wins a race with a zero duration and subsequent restarts", () => {
    const { start, fire, activate } = setup();
    start(0, false);
    expect(activate).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(1);
    fire();
    fire();
    start(1, false);
    vi.runAllTimers();
    expect(activate).toHaveBeenCalledOnce();
});

test("replacing a running timer with a disabled one cancels the old deadline", () => {
    const { start, activate } = setup();
    start(1, false);
    vi.advanceTimersByTime(500);
    start(1, true);
    expect(vi.getTimerCount()).toBe(0);
    start(1, false);
    vi.advanceTimersByTime(999);
    expect(activate).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(activate).toHaveBeenCalledOnce();
});

test.each([-1, NaN, Infinity])("duration %s permits only manual activation", (duration) => {
    const { start, fire, seconds, activate } = setup();
    start(duration, false);
    expect(vi.getTimerCount()).toBe(0);
    expect(seconds).toEqual([0]);
    fire();
    expect(activate).toHaveBeenCalledOnce();
});
