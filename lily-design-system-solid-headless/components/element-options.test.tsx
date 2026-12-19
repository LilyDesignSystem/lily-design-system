import { cleanup, render } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { afterEach, describe, expect, test, vi } from "vitest";

import ClipboardCopyButton from "./ClipboardCopyButton";
import Splitter from "./Splitter";
import Tooltip from "./Tooltip";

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
        const props = { text: "old", copy: async () => "new" };
        render(() => (
            <ClipboardCopyButton
                {...props}
                label="Copy"
            />
        ));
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
        const props = {
            copy: () => Promise.reject(failure),
            fallback: field,
            onError: (error: unknown) => errors.push(error),
        };
        render(() => (
            <ClipboardCopyButton
                {...props}
                label="Copy"
            />
        ));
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
        const props = { text: "x", duration: 500 };
        render(() => (
            <ClipboardCopyButton
                {...props}
                label="Copy"
            />
        ));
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
        render(() => (
            <Splitter
                label="Width"
                value={256}
                min={208}
                max={400}
                unitSize={1}
                onCommit={(v) => commits.push(v)}
            />
        ));
        await settle();
        expect(position()).toBe("256px");
        const separator = document.querySelector(".splitter")!;
        drag(separator, 260, 284);
        expect(separator.getAttribute("aria-valuenow")).toBe("280");
        expect(position()).toBe("280px");
        expect(commits).toEqual([280]);
    });

    test("a value set from outside moves the position", async () => {
        const [width, setWidth] = createSignal(256);
        render(() => (
            <Splitter
                label="Width"
                value={width()}
                max={400}
                unitSize={1}
            />
        ));
        await settle();
        setWidth(300);
        await settle();
        expect(position()).toBe("300px");
    });
});

describe("Tooltip with the trigger element itself (tasks.md P85-T10)", () => {
    test("shows on its keyboard focus, and hides when the trigger is taken away", async () => {
        const button = document.body.appendChild(document.createElement("button"));
        const [trigger, setTrigger] = createSignal<HTMLElement | null>(button);
        render(() => (
            <Tooltip
                label="Save"
                trigger={trigger()}
            />
        ));
        await settle();
        expect(tip().hidden).toBe(true);
        button.focus();
        await settle();
        expect(tip().hidden).toBe(false);
        setTrigger(null);
        await settle();
        expect(tip().hidden).toBe(true);
        button.remove();
    });
});
