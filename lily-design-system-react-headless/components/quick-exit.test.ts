// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from "vitest";

import {
    exitNavigation,
    quickExit,
    shiftPressCounter,
    attach,
    watchShiftShortcut,
} from "./quick-exit";

const shift = { key: "Shift" };

describe("shiftPressCounter", () => {
    test("the third Shift press in a row completes the shortcut, then the count starts again", () => {
        const c = shiftPressCounter();
        expect(c.press(shift, 0)).toBe(false);
        expect(c.press(shift, 100)).toBe(false);
        expect(c.press(shift, 200)).toBe(true);
        expect(c.count).toBe(0);
        expect(c.press(shift, 300)).toBe(false);
        expect(c.count).toBe(1);
    });

    test("another key between presses starts the count again, so typing capitals never exits", () => {
        const c = shiftPressCounter();
        c.press(shift, 0);
        c.press(shift, 10);
        expect(c.press({ key: "A" }, 20)).toBe(false);
        expect(c.count).toBe(0);
        expect(c.press(shift, 30)).toBe(false);
    });

    test("a held key's repeats are not presses", () => {
        const c = shiftPressCounter();
        c.press(shift, 0);
        expect(c.press({ key: "Shift", repeat: true }, 10)).toBe(false);
        expect(c.press({ key: "Shift", repeat: true }, 20)).toBe(false);
        expect(c.count).toBe(1);
    });

    test("a gap longer than the window starts the count again; exactly the window does not", () => {
        const c = shiftPressCounter(3, 5000);
        c.press(shift, 0);
        c.press(shift, 5000);
        expect(c.count).toBe(2);
        c.press(shift, 10001);
        expect(c.count).toBe(1);
    });

    test("the number of presses can be set", () => {
        const c = shiftPressCounter(2);
        c.press(shift, 0);
        expect(c.press(shift, 1)).toBe(true);
    });
});

describe("quickExit", () => {
    afterEach(() => vi.restoreAllMocks());

    test("calls onExit, then replaces the history entry", () => {
        const order: string[] = [];
        const replace = vi.spyOn(exitNavigation, "replace").mockImplementation(() => {
            order.push("replace");
        });
        quickExit("https://example.org/", () => order.push("onExit"));
        expect(replace).toHaveBeenCalledWith("https://example.org/");
        expect(order).toEqual(["onExit", "replace"]);
    });

    test("works without onExit", () => {
        const replace = vi.spyOn(exitNavigation, "replace").mockImplementation(() => {});
        quickExit("/safe");
        expect(replace).toHaveBeenCalledWith("/safe");
    });

    test("navigates with the window's location.replace", () => {
        exitNavigation.replace("#quick-exit-test");
        expect(window.location.hash).toBe("#quick-exit-test");
    });
});

describe("watchShiftShortcut", () => {
    test("exits on the third Shift keydown, and not after destroy", () => {
        const exit = vi.fn();
        let t = 0;
        const handle = watchShiftShortcut(document, exit, () => (t += 10));
        const press = (key: string) =>
            document.dispatchEvent(new KeyboardEvent("keydown", { key }));
        press("Shift");
        press("Shift");
        expect(exit).not.toHaveBeenCalled();
        press("Shift");
        expect(exit).toHaveBeenCalledTimes(1);
        handle.destroy();
        press("Shift");
        press("Shift");
        press("Shift");
        expect(exit).toHaveBeenCalledTimes(1);
    });

    test("times presses with the clock by default", () => {
        vi.useFakeTimers();
        try {
            const exit = vi.fn();
            const handle = watchShiftShortcut(document, exit);
            const press = () =>
                document.dispatchEvent(new KeyboardEvent("keydown", { key: "Shift" }));
            press();
            press();
            vi.advanceTimersByTime(6000);
            press();
            expect(exit).not.toHaveBeenCalled();
            press();
            press();
            expect(exit).toHaveBeenCalledTimes(1);
            handle.destroy();
        } finally {
            vi.useRealTimers();
        }
    });
});

describe("attach (Blazor)", () => {
    afterEach(() => vi.restoreAllMocks());
    const shift = () => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Shift" }));

    test("Shift three times runs .NET's RunExit, then leaves for the link's href", async () => {
        const order: string[] = [];
        vi.spyOn(exitNavigation, "replace").mockImplementation((href) => {
            order.push("replace " + href);
        });
        const link = document.createElement("a");
        link.setAttribute("href", "/safe");
        const dotnet = { invokeMethodAsync: vi.fn(async (m: string) => void order.push(m)) };
        const handle = attach(link, dotnet);
        shift();
        shift();
        shift();
        await vi.waitFor(() => expect(order).toEqual(["RunExit", "replace /safe"]));
        handle.dispose();
        shift();
        shift();
        shift();
        await Promise.resolve();
        expect(dotnet.invokeMethodAsync).toHaveBeenCalledTimes(1);
    });

    test("leaves even if RunExit fails, and without .NET or an href", async () => {
        const replace = vi.spyOn(exitNavigation, "replace").mockImplementation(() => {});
        const failing = document.createElement("a");
        failing.setAttribute("href", "/a");
        const one = attach(failing, {
            invokeMethodAsync: () => Promise.reject(new Error("gone")),
        });
        shift();
        shift();
        shift();
        await vi.waitFor(() => expect(replace).toHaveBeenCalledWith("/a"));
        one.dispose();
        const two = attach(document.createElement("a"));
        shift();
        shift();
        shift();
        await vi.waitFor(() => expect(replace).toHaveBeenCalledWith(""));
        two.dispose();
    });
});
