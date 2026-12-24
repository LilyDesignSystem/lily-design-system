// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import {
    WHEEL_SCROLL_SETTLE_MS,
    isWheelRtl,
    isWheelTypeaheadKey,
    nextWheelIndex,
    nextWheelPrefix,
    wheelIndexNearest,
    wheelMoveKey,
    wheelKeyStep,
    wheelClickIndex,
    wheelTypeaheadIndex,
    watchWheelScroll,
    WheelPickerError,
    type WheelOption,
} from "./wheel-picker";

const opts = (labels: string[], disabled: number[] = []): WheelOption[] =>
    labels.map((label, i) => ({ value: String(i), label, disabled: disabled.includes(i) }));
const months = opts(["January", "February", "March", "April", "May", "June"]);

describe("wheel input after reset", () => {
    const list = document.createElement("div");
    const previous = { prefix: "m", at: Date.now() };
    const config = {
        list,
        orientation: "vertical" as const,
        takeReset: () => true,
        initialIndex: () => 1,
    };

    test("IME, cancelled and unrelated keys leave the pending restore alone", () => {
        const takeReset = vi.fn(() => true);
        const preventDefault = vi.fn();
        for (const detail of [
            { isComposing: true },
            { nativeEvent: { isComposing: true } },
            { keyCode: 229 },
            { nativeEvent: { keyCode: 229 } },
            { defaultPrevented: true },
            { ctrlKey: true },
            { key: "Tab" },
        ]) {
            expect(
                wheelKeyStep({ key: "ArrowDown", preventDefault, ...detail }, months, 4, previous, {
                    ...config,
                    takeReset,
                }),
            ).toBeUndefined();
        }
        expect(takeReset).not.toHaveBeenCalled();
        expect(preventDefault).not.toHaveBeenCalled();
    });

    test("a reset changes the starting index and discards previous typeahead", () => {
        const preventDefault = vi.fn();
        const step = (key: string, reset = true) =>
            wheelKeyStep({ key, preventDefault }, months, 4, previous, {
                ...config,
                takeReset: () => reset,
            });
        expect(step("ArrowDown")).toEqual({
            index: 2,
            reset: true,
            typeahead: { prefix: "", at: 0 },
        });
        expect(step("ArrowUp", false)?.index).toBe(3);
        expect(step("j")).toMatchObject({ index: 5, typeahead: { prefix: "j" } });
        expect(step("x")).toMatchObject({ index: -1, reset: true });
        expect(step("a", false)?.reset).toBe(false);
        expect(preventDefault).toHaveBeenCalledTimes(2);
    });

    test("only a live enabled option in this list receives a click", () => {
        list.innerHTML =
            '<div role="option" aria-disabled="true"></div><div role="option"><span>May</span></div>';
        const click = (target: EventTarget | null, defaultPrevented = false) =>
            wheelClickIndex({ target, defaultPrevented }, list);
        const label = list.querySelector("span")!;
        expect(click(label)).toBe(1);
        expect(click(label, true)).toBe(-1);
        expect(click(list.firstChild)).toBe(-1);
        expect(click(label.firstChild)).toBe(-1);
        expect(click(null)).toBe(-1);
        list.replaceChildren();
        expect(click(label)).toBe(-1);
    });
});

describe("nextWheelIndex", () => {
    test("arrows move one enabled option", () => {
        expect(nextWheelIndex(months, 1, "ArrowDown")).toBe(2);
        expect(nextWheelIndex(months, 1, "ArrowUp")).toBe(0);
    });

    test("arrows stop at the ends unless looping", () => {
        expect(nextWheelIndex(months, 5, "ArrowDown")).toBe(5);
        expect(nextWheelIndex(months, 0, "ArrowUp")).toBe(0);
        expect(nextWheelIndex(months, 5, "ArrowDown", { loop: true })).toBe(0);
        expect(nextWheelIndex(months, 0, "ArrowUp", { loop: true })).toBe(5);
    });

    test("Home and End jump to the first and last enabled, never wrapping", () => {
        const o = opts(["a", "b", "c", "d"], [0, 3]);
        expect(nextWheelIndex(o, 2, "Home", { loop: true })).toBe(1);
        expect(nextWheelIndex(o, 1, "End", { loop: true })).toBe(2);
    });

    test("PageDown and PageUp move by pageSize enabled options and clamp", () => {
        expect(nextWheelIndex(months, 0, "PageDown", { pageSize: 2 })).toBe(2);
        expect(nextWheelIndex(months, 4, "PageDown", { pageSize: 5 })).toBe(5);
        expect(nextWheelIndex(months, 1, "PageUp", { pageSize: 5, loop: true })).toBe(0);
    });

    test("disabled options are skipped", () => {
        const o = opts(["a", "b", "c", "d"], [1, 2]);
        expect(nextWheelIndex(o, 0, "ArrowDown")).toBe(3);
        expect(nextWheelIndex(o, 3, "ArrowUp")).toBe(0);
    });

    test("with nothing selected, Down chooses the first and Up the last enabled", () => {
        const o = opts(["a", "b", "c"], [0]);
        expect(nextWheelIndex(o, -1, "ArrowDown")).toBe(1);
        expect(nextWheelIndex(o, -1, "ArrowUp")).toBe(2);
        expect(nextWheelIndex(o, -1, "PageDown")).toBe(1);
    });

    test("a disabled current index is treated as nothing selected", () => {
        const o = opts(["a", "b", "c"], [1]);
        expect(nextWheelIndex(o, 1, "ArrowDown")).toBe(0);
    });

    test("returns -1 when no option can be selected", () => {
        expect(nextWheelIndex(opts(["a", "b"], [0, 1]), 0, "ArrowDown")).toBe(-1);
        expect(nextWheelIndex([], -1, "Home")).toBe(-1);
    });
});

describe("type-ahead", () => {
    test("moves to the next option starting with the letter, wrapping, skipping the current one", () => {
        const o = opts(["Monday", "Tuesday", "Thursday", "Friday", "Tuesday"]);
        expect(wheelTypeaheadIndex(o, 0, "t")).toBe(1);
        expect(wheelTypeaheadIndex(o, 1, "t")).toBe(2);
        expect(wheelTypeaheadIndex(o, 4, "m")).toBe(0);
    });

    test("a growing prefix may stay on the current option", () => {
        const o = opts(["Thursday", "Tuesday"]);
        expect(wheelTypeaheadIndex(o, 0, "th")).toBe(0);
        expect(wheelTypeaheadIndex(o, 0, "tu")).toBe(1);
    });

    test("a repeated letter steps through the options that start with it", () => {
        const o = opts(["Sat", "Sun", "Mon"]);
        expect(wheelTypeaheadIndex(o, 0, "ss")).toBe(1);
    });

    test("ignores case and diacritics, and skips disabled options", () => {
        const o = opts(["Zoé", "Zebra", "Zoo"], [0]);
        expect(wheelTypeaheadIndex(o, -1, "ZO")).toBe(2);
        expect(wheelTypeaheadIndex(opts(["École", "Eve"]), -1, "e")).toBe(0);
    });

    test("returns -1 for no match or an empty prefix", () => {
        expect(wheelTypeaheadIndex(months, 0, "x")).toBe(-1);
        expect(wheelTypeaheadIndex(months, 0, "")).toBe(-1);
    });

    test("the prefix grows within the reset time and starts over after it", () => {
        const a = nextWheelPrefix({ prefix: "", at: 0 }, "t", 100);
        const b = nextWheelPrefix(a, "h", 400);
        expect(b.prefix).toBe("th");
        expect(nextWheelPrefix(b, "u", 2000).prefix).toBe("u");
    });

    test("only printable characters without modifiers are type-ahead keys", () => {
        expect(isWheelTypeaheadKey({ key: "a" })).toBe(true);
        expect(isWheelTypeaheadKey({ key: " " })).toBe(false);
        expect(isWheelTypeaheadKey({ key: "Enter" })).toBe(false);
        expect(isWheelTypeaheadKey({ key: "a", ctrlKey: true })).toBe(false);
    });
});

describe("wheelMoveKey", () => {
    test("a vertical wheel moves with ArrowUp and ArrowDown only", () => {
        expect(wheelMoveKey("ArrowDown")).toBe("ArrowDown");
        expect(wheelMoveKey("ArrowUp", "vertical")).toBe("ArrowUp");
        expect(wheelMoveKey("ArrowRight", "vertical")).toBeUndefined();
        expect(wheelMoveKey("ArrowLeft", "vertical", true)).toBeUndefined();
    });

    test("a horizontal wheel moves with ArrowLeft and ArrowRight, swapped right-to-left", () => {
        expect(wheelMoveKey("ArrowRight", "horizontal")).toBe("ArrowDown");
        expect(wheelMoveKey("ArrowLeft", "horizontal")).toBe("ArrowUp");
        expect(wheelMoveKey("ArrowRight", "horizontal", true)).toBe("ArrowUp");
        expect(wheelMoveKey("ArrowLeft", "horizontal", true)).toBe("ArrowDown");
        expect(wheelMoveKey("ArrowDown", "horizontal")).toBeUndefined();
    });

    test("Home, End and the Page keys move either orientation", () => {
        for (const key of ["Home", "End", "PageUp", "PageDown"]) {
            expect(wheelMoveKey(key, "vertical")).toBe(key);
            expect(wheelMoveKey(key, "horizontal", true)).toBe(key);
        }
        expect(wheelMoveKey("Enter", "horizontal")).toBeUndefined();
    });
});

describe("isWheelRtl", () => {
    // A stand-in for Element.closest("[dir]"), so this file runs without a DOM.
    const within = (dir: string | null) =>
        ({
            closest: () => (dir === null ? null : { getAttribute: () => dir }),
        }) as unknown as Element;

    test("follows the nearest dir attribute", () => {
        expect(isWheelRtl(within("rtl"))).toBe(true);
        expect(isWheelRtl(within("RTL"))).toBe(true);
        expect(isWheelRtl(within("ltr"))).toBe(false);
        expect(isWheelRtl(within(null))).toBe(false);
    });
});

describe("wheelIndexNearest", () => {
    test("chooses the option whose middle is nearest the centre", () => {
        expect(wheelIndexNearest(months, [10, 30, 50, 70, 90, 110], 52)).toBe(2);
        expect(wheelIndexNearest(months, [10, 30, 50, 70, 90, 110], 0)).toBe(0);
        expect(wheelIndexNearest(months, [10, 30, 50, 70, 90, 110], 500)).toBe(5);
    });

    test("skips disabled options, and a tie goes to the earlier one", () => {
        const some = opts(["A", "B", "C"], [1]);
        expect(wheelIndexNearest(some, [10, 30, 50], 30)).toBe(0);
        expect(wheelIndexNearest(some, [10, 30, 50], 31)).toBe(2);
    });

    test("is -1 when nothing is enabled", () => {
        expect(wheelIndexNearest(opts(["A"], [0]), [10], 10)).toBe(-1);
        expect(wheelIndexNearest([], [], 10)).toBe(-1);
    });
});

describe("watchWheelScroll", () => {
    // The wheel settles a quiet spell after its last wheel, scroll or scrollend event, never at scrollend itself (P96-T56).
    beforeEach(() => {
        vi.useFakeTimers();
    });
    afterEach(() => {
        vi.useRealTimers();
    });

    test("zoom and cancelled wheel events never change the selection", () => {
        const list = document.createElement("div");
        list.innerHTML = '<div role="option">A</div>';
        const choose = vi.fn();
        const stop = watchWheelScroll(list, {
            options: () => opts(["A"]),
            selected: () => -1,
            orientation: () => "vertical",
            disabled: () => false,
            choose,
            recentre: vi.fn(),
        });
        list.dispatchEvent(new WheelEvent("wheel", { ctrlKey: true, deltaY: 10 }));
        list.dispatchEvent(new Event("scroll"));
        vi.advanceTimersByTime(WHEEL_SCROLL_SETTLE_MS);
        const cancelled = new WheelEvent("wheel", { cancelable: true, deltaY: 10 });
        cancelled.preventDefault();
        list.dispatchEvent(cancelled);
        vi.advanceTimersByTime(WHEEL_SCROLL_SETTLE_MS);
        list.addEventListener("wheel", (event) => event.preventDefault(), { once: true });
        list.dispatchEvent(new WheelEvent("wheel", { cancelable: true, deltaY: 10 }));
        vi.advanceTimersByTime(WHEEL_SCROLL_SETTLE_MS);
        expect(choose).not.toHaveBeenCalled();
        list.dispatchEvent(new WheelEvent("wheel", { deltaY: 10 }));
        vi.advanceTimersByTime(WHEEL_SCROLL_SETTLE_MS);
        expect(choose).toHaveBeenCalledExactlyOnceWith(0);
        stop();
    });

    test("settling skips incomplete renders and never counts nested options", () => {
        const list = document.createElement("div");
        const choose = vi.fn();
        const stop = watchWheelScroll(list, {
            options: () => opts(["A", "B"]),
            selected: () => -1,
            orientation: () => "vertical",
            disabled: () => false,
            choose,
            recentre: vi.fn(),
        });
        const settle = () => {
            list.dispatchEvent(new Event("wheel"));
            vi.advanceTimersByTime(WHEEL_SCROLL_SETTLE_MS);
        };
        list.innerHTML = '<div role="option">A</div>';
        settle();
        expect(choose).not.toHaveBeenCalled();
        list.innerHTML =
            '<div role="option">A<div role="option">nested</div></div><div role="option">B</div>';
        list.firstElementChild!.getBoundingClientRect = () => ({ top: 30, height: 10 }) as DOMRect;
        settle();
        expect(choose).toHaveBeenCalledExactlyOnceWith(1);
        stop();
    });

    test("horizontal settling ignores disabled rows and an already centred selection", () => {
        const list = document.createElement("div");
        list.innerHTML = '<div role="option">A</div><div role="option">B</div>';
        list.getBoundingClientRect = () => ({ left: 10, width: 120 }) as DOMRect;
        list.firstElementChild!.getBoundingClientRect = () => ({ left: 10, width: 20 }) as DOMRect;
        list.lastElementChild!.getBoundingClientRect = () => ({ left: 60, width: 20 }) as DOMRect;
        let options = opts(["A", "B"], [0, 1]);
        const choose = vi.fn();
        const recentre = vi.fn();
        const stop = watchWheelScroll(list, {
            options: () => options,
            selected: () => 1,
            orientation: () => "horizontal",
            disabled: () => false,
            choose,
            recentre,
        });
        const turn = () => {
            list.dispatchEvent(new Event("wheel"));
            vi.advanceTimersByTime(WHEEL_SCROLL_SETTLE_MS);
        };
        turn();
        options = opts(["A", "B"]);
        turn();
        expect(choose).not.toHaveBeenCalled();
        expect(recentre).not.toHaveBeenCalled();
        options = opts(["A", "B"], [1]);
        turn();
        expect(choose).toHaveBeenCalledExactlyOnceWith(0);
        stop();
    });

    test("chooses the enabled option at the centre, recentres the selected one, and cleans up", () => {
        const list = document.createElement("div");
        list.innerHTML = '<div role="option">A</div><div role="option">B</div>';
        list.getBoundingClientRect = () => ({ top: 0, height: 200 }) as DOMRect;
        const rows = [...list.querySelectorAll<HTMLElement>('[role="option"]')];
        rows[0].getBoundingClientRect = () => ({ top: 20, height: 20 }) as DOMRect;
        rows[1].getBoundingClientRect = () => ({ top: 90, height: 20 }) as DOMRect;
        const choose = vi.fn();
        const recentre = vi.fn();
        let selected = 0;
        const cleanup = watchWheelScroll(list, {
            options: () => opts(["A", "B"]),
            selected: () => selected,
            orientation: () => "vertical",
            disabled: () => false,
            choose,
            recentre,
        });

        list.dispatchEvent(new Event("wheel"));
        list.dispatchEvent(new Event("scrollend"));
        vi.advanceTimersByTime(WHEEL_SCROLL_SETTLE_MS + 1);
        expect(choose).toHaveBeenCalledWith(1);

        selected = 1;
        rows[1].getBoundingClientRect = () => ({ top: 100, height: 20 }) as DOMRect;
        list.dispatchEvent(new Event("touchstart"));
        list.dispatchEvent(new Event("scrollend"));
        vi.advanceTimersByTime(WHEEL_SCROLL_SETTLE_MS + 1);
        expect(recentre).toHaveBeenCalledOnce();

        cleanup();
        list.dispatchEvent(new Event("wheel"));
        list.dispatchEvent(new Event("scrollend"));
        vi.advanceTimersByTime(WHEEL_SCROLL_SETTLE_MS + 1);
        expect(choose).toHaveBeenCalledOnce();
    });

    test("ignores programmatic scrolling and a disabled wheel", () => {
        const list = document.createElement("div");
        const choose = vi.fn();
        watchWheelScroll(list, {
            options: () => opts(["A"]),
            selected: () => 0,
            orientation: () => "horizontal",
            disabled: () => true,
            choose,
            recentre: vi.fn(),
        });
        list.dispatchEvent(new Event("scrollend"));
        vi.advanceTimersByTime(WHEEL_SCROLL_SETTLE_MS + 1);
        list.dispatchEvent(new Event("pointerdown"));
        list.dispatchEvent(new Event("scrollend"));
        vi.advanceTimersByTime(WHEEL_SCROLL_SETTLE_MS + 1);
        expect(choose).not.toHaveBeenCalled();
    });

    test("keyboard, disabled gestures and later programmatic scrolling cannot commit stale motion", () => {
        const list = document.createElement("div");
        list.innerHTML = '<div role="option">A</div>';
        const choose = vi.fn();
        let disabled = false;
        const stop = watchWheelScroll(list, {
            options: () => opts(["A"]),
            selected: () => -1,
            orientation: () => "vertical",
            disabled: () => disabled,
            choose,
            recentre: vi.fn(),
        });
        const send = (name: string) => list.dispatchEvent(new Event(name));
        send("wheel");
        stop.cancel();
        send("scrollend");
        expect(vi.getTimerCount()).toBe(0);
        send("wheel");
        send("keydown");
        send("scroll");
        expect(vi.getTimerCount()).toBe(0);
        send("wheel");
        disabled = true;
        vi.advanceTimersByTime(WHEEL_SCROLL_SETTLE_MS);
        send("wheel");
        disabled = false;
        send("scrollend");
        vi.advanceTimersByTime(WHEEL_SCROLL_SETTLE_MS);
        expect(choose).not.toHaveBeenCalled();
        send("wheel");
        vi.advanceTimersByTime(WHEEL_SCROLL_SETTLE_MS);
        expect(choose).toHaveBeenCalledWith(0);
        stop();
    });

    test("a click after the gesture cancels it, and a scroll with no scrollend settles by timer", () => {
        const list = document.createElement("div");
        list.innerHTML = '<div role="option">A</div><div role="option">B</div>';
        list.getBoundingClientRect = () => ({ top: 0, height: 200 }) as DOMRect;
        const rows = [...list.querySelectorAll<HTMLElement>('[role="option"]')];
        rows[0].getBoundingClientRect = () => ({ top: 20, height: 20 }) as DOMRect;
        rows[1].getBoundingClientRect = () => ({ top: 90, height: 20 }) as DOMRect;
        const choose = vi.fn();
        watchWheelScroll(list, {
            options: () => opts(["A", "B"]),
            selected: () => 0,
            orientation: () => "vertical",
            disabled: () => false,
            choose,
            recentre: vi.fn(),
        });
        list.dispatchEvent(new Event("pointerdown"));
        list.dispatchEvent(new Event("click"));
        list.dispatchEvent(new Event("scroll"));
        vi.advanceTimersByTime(WHEEL_SCROLL_SETTLE_MS + 1);
        expect(choose).not.toHaveBeenCalled();

        list.dispatchEvent(new Event("wheel"));
        list.dispatchEvent(new Event("scroll"));
        vi.advanceTimersByTime(WHEEL_SCROLL_SETTLE_MS + 1);
        expect(choose).toHaveBeenCalledWith(1);
    });

    test("a scrollend between notches (Firefox) chooses once, where the wheel stops", () => {
        const list = document.createElement("div");
        list.innerHTML =
            '<div role="option">A</div><div role="option">B</div><div role="option">C</div>';
        list.getBoundingClientRect = () => ({ top: 0, height: 200 }) as DOMRect;
        const rows = [...list.querySelectorAll<HTMLElement>('[role="option"]')];
        const at = (middles: number[]) =>
            rows.forEach(
                (row, i) =>
                    (row.getBoundingClientRect = () =>
                        ({ top: middles[i] - 10, height: 20 }) as DOMRect),
            );
        const choose = vi.fn();
        watchWheelScroll(list, {
            options: () => opts(["A", "B", "C"]),
            selected: () => 0,
            orientation: () => "vertical",
            disabled: () => false,
            choose,
            recentre: vi.fn(),
        });
        at([60, 100, 140]);
        list.dispatchEvent(new Event("wheel"));
        list.dispatchEvent(new Event("scroll"));
        list.dispatchEvent(new Event("scrollend"));
        vi.advanceTimersByTime(WHEEL_SCROLL_SETTLE_MS / 2);
        at([20, 60, 100]);
        list.dispatchEvent(new Event("wheel"));
        list.dispatchEvent(new Event("scroll"));
        list.dispatchEvent(new Event("scrollend"));
        expect(choose).not.toHaveBeenCalled();
        vi.advanceTimersByTime(WHEEL_SCROLL_SETTLE_MS + 1);
        expect(choose).toHaveBeenCalledOnce();
        expect(choose).toHaveBeenCalledWith(2);
    });
});

describe("invalid input is an error (checked arithmetic)", () => {
    const opts = [
        { value: "a", label: "Ant" },
        { value: "b", label: "Bee" },
    ];
    const reason = (fn: () => unknown): string | undefined => {
        try {
            fn();
        } catch (error) {
            expect(error).toBeInstanceOf(RangeError);
            expect(error).toBeInstanceOf(WheelPickerError);
            return (error as WheelPickerError).reason;
        }
        return undefined;
    };
    test("a current out of range", () => {
        expect(reason(() => nextWheelIndex(opts, 2, "ArrowDown"))).toBe("current");
        expect(reason(() => wheelTypeaheadIndex(opts, -2, "a"))).toBe("current");
    });
    test("a pageSize that is not a positive whole number", () => {
        for (const pageSize of [0, -1, 2.5, NaN]) {
            expect(reason(() => nextWheelIndex(opts, 0, "PageDown", { pageSize }))).toBe(
                "pageSize",
            );
        }
    });
    test("middles that do not match the options, or a centre that is not finite", () => {
        expect(reason(() => wheelIndexNearest(opts, [0], 10))).toBe("middles");
        const partial: number[] = [];
        partial[1] = 10;
        expect(reason(() => wheelIndexNearest(opts, partial, 10))).toBe("middles");
        expect(reason(() => wheelIndexNearest(opts, [0, Infinity], 10))).toBe("middles");
        expect(reason(() => wheelIndexNearest(opts, [0, 40], NaN))).toBe("centre");
    });
});
