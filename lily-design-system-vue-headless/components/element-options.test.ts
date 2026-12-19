import { cleanup, render } from "@testing-library/vue";
import { afterEach, describe, expect, test, vi } from "vitest";

import ClipboardCopyButton from "./ClipboardCopyButton.vue";
import Splitter from "./Splitter.vue";
import Tooltip from "./Tooltip.vue";

function clipboard(writeText: (text: string) => Promise<void>) {
    const spy = vi.fn(writeText);
    Object.defineProperty(navigator, "clipboard", {
        value: { writeText: spy },
        configurable: true,
    });
    return spy;
}

function drag(separator: Element, from: number, to: number) {
    for (const [type, clientX] of [
        ["pointerdown", from],
        ["pointermove", to],
        ["pointerup", to],
    ] as const) {
        const event = new MouseEvent(type, { bubbles: true, cancelable: true, button: 0, clientX });
        Object.defineProperty(event, "pointerId", { value: 1 });
        separator.dispatchEvent(event);
    }
}

const settle = () => new Promise((resolve) => setTimeout(resolve));
const position = () =>
    document.querySelector<HTMLElement>(".splitter")!.style.getPropertyValue("--splitter-position");
const tip = () => document.querySelector<HTMLElement>(".tooltip")!;
const copyButton = () => document.querySelector<HTMLElement>("button.clipboard-copy-button")!;

afterEach(() => {
    vi.useRealTimers();
    cleanup();
});

describe("ClipboardCopyButton copy, fallback and duration (tasks.md P85-T9)", () => {
    test("copy gives the text at click time and wins over text", async () => {
        const writeText = clipboard(() => Promise.resolve());
        render(ClipboardCopyButton, {
            props: { label: "Copy", ...{ text: "old", copy: async () => "new" } },
        });
        copyButton().click();
        await settle();
        expect(writeText.mock.calls).toEqual([["new"]]);
    });

    test("a copy that throws copies nothing, selects the fallback's text and reports", async () => {
        const writeText = clipboard(() => Promise.resolve());
        const failure = new Error("offline");
        const errors: unknown[] = [];
        const field = document.body.appendChild(document.createElement("input"));
        field.value = "by hand";
        render(ClipboardCopyButton, {
            props: {
                label: "Copy",
                ...{
                    copy: () => Promise.reject(failure),
                    fallback: field,
                    onError: (error: unknown) => errors.push(error),
                },
            },
        });
        copyButton().click();
        await settle();
        expect(writeText).not.toHaveBeenCalled();
        expect(errors).toEqual([failure]);
        expect(document.activeElement).toBe(field);
        expect([field.selectionStart, field.selectionEnd]).toEqual([0, 7]);
        field.remove();
    });

    test("duration sets how long data-copied stays, and a second copy starts it again", async () => {
        clipboard(() => Promise.resolve());
        vi.useFakeTimers();
        render(ClipboardCopyButton, { props: { label: "Copy", ...{ text: "x", duration: 500 } } });
        const after = async (ms: number) => {
            await vi.advanceTimersByTimeAsync(ms);
            return copyButton().getAttribute("data-copied");
        };
        copyButton().click();
        expect(await after(400)).toBe("true");
        copyButton().click();
        expect(await after(400)).toBe("true");
        expect(await after(100)).toBe("false");
    });
});

describe("Splitter unitSize (tasks.md P85-T9)", () => {
    test("a drag is relative to the press, in units of that many pixels", async () => {
        const commits: number[] = [];
        render(Splitter, {
            props: {
                label: "Width",
                modelValue: 256,
                min: 208,
                max: 400,
                unitSize: 1,
                onCommit: (v: number) => commits.push(v),
            },
        });
        await settle();
        expect(position()).toBe("256px");
        const separator = document.querySelector(".splitter")!;
        drag(separator, 260, 284);
        expect(separator.getAttribute("aria-valuenow")).toBe("280");
        expect(position()).toBe("280px");
        expect(commits).toEqual([280]);
    });

    test("a value set from outside moves the position", async () => {
        const { rerender } = render(Splitter, {
            props: { label: "Width", modelValue: 256, max: 400, unitSize: 1 },
        });
        await rerender({ modelValue: 300 });
        await settle();
        expect(position()).toBe("300px");
    });
});

describe("Tooltip with the trigger element itself (tasks.md P85-T10)", () => {
    test("shows on its keyboard focus, and hides when the trigger is taken away", async () => {
        const button = document.body.appendChild(document.createElement("button"));
        const { rerender } = render(Tooltip, { props: { label: "Save", trigger: button } });
        await settle();
        expect(tip().hidden).toBe(true);
        button.focus();
        await settle();
        expect(tip().hidden).toBe(false);
        await rerender({ trigger: null });
        await settle();
        expect(tip().hidden).toBe(true);
        button.remove();
    });
});
