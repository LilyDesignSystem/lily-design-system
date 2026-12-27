// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from "vitest";
import { checkClipboardDuration, createClipboardCopy } from "./clipboard-copy.js";
import { attachClipboardButton } from "./clipboard-button.js";

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    document.body.replaceChildren();
});

describe("clipboard request lifetime", () => {
    test.each([-1, NaN, Infinity, 2147483648])(
        "rejects invalid duration %s before reading the source",
        async (duration) => {
            const source = vi.fn();
            const failure = vi.fn();
            await createClipboardCopy(vi.fn()).copy({ source, duration, failure });
            expect(source).not.toHaveBeenCalled();
            expect(failure).toHaveBeenCalledWith(expect.any(RangeError));
        },
    );

    test("writes within user activation, accepts empty text and restarts the feedback window", async () => {
        vi.useFakeTimers();
        checkClipboardDuration(2147483647);
        const writeText = vi.fn().mockResolvedValue(undefined);
        vi.stubGlobal("navigator", { clipboard: { writeText } });
        const state = vi.fn();
        const controller = createClipboardCopy(state);
        const request = controller.copy({ source: () => "" });
        expect(writeText).toHaveBeenCalledWith("");
        await request;
        vi.advanceTimersByTime(1999);
        expect(state).toHaveBeenLastCalledWith(true);
        await controller.copy({ source: () => Promise.resolve("next"), duration: 2 });
        vi.advanceTimersByTime(1);
        expect(state).toHaveBeenLastCalledWith(true);
        vi.advanceTimersByTime(1);
        expect(state).toHaveBeenLastCalledWith(false);
        expect(vi.getTimerCount()).toBe(0);
    });

    test("consumer teardown inside success leaves no timeout", async () => {
        vi.useFakeTimers();
        const controller = createClipboardCopy(vi.fn());
        await controller.copy({
            source: () => "x",
            write: async () => {},
            success: controller.cancel,
            duration: 0,
        });
        expect(vi.getTimerCount()).toBe(0);
    });

    test("late text, success and failure do not affect a newer request", async () => {
        vi.useFakeTimers();
        const state = vi.fn();
        const controller = createClipboardCopy(state);
        const write = vi.fn().mockResolvedValue(undefined);
        const success = vi.fn(),
            failure = vi.fn(),
            fallback = vi.fn();
        const options = { source: () => "x", write, success, failure, fallback };
        const text = controller.copy({ ...options, source: async () => "old" });
        const stale = controller.copy(options);
        const rejected = controller.copy({
            ...options,
            write: async () => {
                throw Error("denied");
            },
        });
        const latest = controller.copy({ ...options, source: () => "new" });
        await Promise.all([text, stale, rejected, latest]);
        expect(write.mock.calls).toEqual([["x"], ["new"]]);
        expect(success).toHaveBeenCalledOnce();
        expect(fallback).not.toHaveBeenCalled();
        expect(failure).not.toHaveBeenCalled();
        expect(vi.getTimerCount()).toBe(1);
        controller.cancel();
        expect(vi.getTimerCount()).toBe(0);
    });

    test("selection failure preserves the original error and selection may cancel reporting", async () => {
        const controller = createClipboardCopy(vi.fn());
        const failure = vi.fn();
        await controller.copy({
            source: () => undefined,
            fallback: () => {
                throw Error("unavailable");
            },
            failure,
        });
        expect(failure).toHaveBeenCalledWith(expect.any(TypeError));
        await controller.copy({
            source: () => {
                throw Error("offline");
            },
            fallback: controller.cancel,
            failure,
        });
        expect(failure).toHaveBeenCalledOnce();
    });
});

describe("standalone clipboard button", () => {
    function mount() {
        const root = document.body
            .appendChild(document.createElement("div"))
            .attachShadow({ mode: "open" });
        const button = document.createElement("button");
        button.textContent = "Copy";
        root.appendChild(button);
        const writeText = vi.fn().mockResolvedValue(undefined);
        Object.defineProperty(window.navigator, "clipboard", {
            configurable: true,
            value: { writeText },
        });
        const success = vi.fn(),
            failure = vi.fn();
        root.addEventListener("lily-success", success);
        root.addEventListener("lily-error", failure);
        const dispose = attachClipboardButton(button);
        return { root, button, writeText, success, failure, dispose };
    }

    test("reads a live field or text within its own shadow tree and respects empty literals", async () => {
        vi.useFakeTimers();
        const { root, button, writeText, success, dispose } = mount();
        const code = document.createElement("code");
        code.textContent = "  sample  ";
        const input = document.createElement("input");
        root.append(code, input);
        button.dataset.duration = "0";
        button.click();
        button.dataset.clipboardTarget = "code";
        button.click();
        button.dataset.clipboardTarget = "input";
        input.value = "edited";
        button.click();
        button.dataset.clipboardText = "";
        button.click();
        await Promise.resolve();
        expect(writeText.mock.calls).toEqual([["Copy"], ["  sample  "], ["edited"], [""]]);
        expect(success).toHaveBeenCalledOnce();
        expect(button.dataset.copied).toBe("true");
        vi.advanceTimersByTime(0);
        expect(button.dataset.copied).toBe("false");
        dispose();
    });

    test("selects the fallback element's text only when the copy fails", async () => {
        const code = document.body.appendChild(document.createElement("code"));
        code.textContent = "sample";
        const button = document.body.appendChild(document.createElement("button"));
        button.dataset.clipboardTarget = "code";
        button.dataset.clipboardFallback = "code";
        const writeText = vi.fn().mockResolvedValue(undefined);
        Object.defineProperty(window.navigator, "clipboard", {
            configurable: true,
            value: { writeText },
        });
        const failure = vi.fn();
        button.addEventListener("lily-error", failure);
        const dispose = attachClipboardButton(button);
        window.getSelection()!.removeAllRanges();
        button.click();
        await Promise.resolve();
        expect(window.getSelection()!.toString()).toBe("");
        writeText.mockRejectedValue(new Error("refused"));
        button.click();
        await vi.waitFor(() => expect(failure).toHaveBeenCalledOnce());
        expect(window.getSelection()!.toString()).toBe("sample");
        dispose();
    });

    test("focuses and selects a fallback field inside the button's own shadow tree", async () => {
        const { root, button, writeText, failure, dispose } = mount();
        const input = root.appendChild(document.createElement("input"));
        input.value = "sample";
        button.dataset.clipboardFallback = "input";
        writeText.mockRejectedValue(new Error("refused"));
        button.click();
        await vi.waitFor(() => expect(failure).toHaveBeenCalledOnce());
        expect(root.activeElement).toBe(input);
        expect([input.selectionStart, input.selectionEnd]).toEqual([0, 6]);
        // A selector that matches nothing, or is not a selector, still reports the failed copy.
        for (const selector of ["#none", "[["]) {
            failure.mockClear();
            button.dataset.clipboardFallback = selector;
            button.click();
            await vi.waitFor(() => expect(failure).toHaveBeenCalledOnce());
            expect(failure.mock.calls[0][0].detail.error.message).toBe("refused");
        }
        dispose();
    });

    test("reports missing targets without copying the button label", () => {
        const { button, failure, writeText, dispose } = mount();
        button.dataset.clipboardTarget = "#missing";
        button.click();
        expect(failure.mock.calls[0][0].detail.error.message).toMatch(/target not found/);
        expect(writeText).not.toHaveBeenCalled();
        dispose();
    });

    test("ignores prevented, disabled, detached and disposed activations", async () => {
        const { button, writeText, success, dispose } = mount();
        button.addEventListener("click", (event) => event.preventDefault(), {
            capture: true,
            once: true,
        });
        button.click();
        button.setAttribute("aria-disabled", "true");
        button.click();
        button.removeAttribute("aria-disabled");
        button.click();
        button.remove();
        button.click();
        await Promise.resolve();
        expect(success).not.toHaveBeenCalled();
        document.body.append(button);
        dispose();
        button.click();
        expect(writeText).toHaveBeenCalledOnce();
    });
});
