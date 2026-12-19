import { afterEach, describe, expect, test, vi } from "vitest";

import { ClipboardCopyButton } from "./clipboard-copy-button.js";
import { Splitter } from "./splitter.js";

for (const [name, element] of [
    ["lily-clipboard-copy-button", ClipboardCopyButton],
    ["lily-splitter", Splitter],
] as const)
    if (!customElements.get(name)) customElements.define(name, element);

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
    document
        .querySelector<HTMLElement>("lily-splitter")!
        .style.getPropertyValue("--splitter-position");
const copyButton = () => document.querySelector<HTMLElement>("button.clipboard-copy-button")!;

function copyHost(attributes: string, properties: Partial<ClipboardCopyButton> = {}) {
    document.body.insertAdjacentHTML(
        "beforeend",
        `<lily-clipboard-copy-button label="Copy" ${attributes}></lily-clipboard-copy-button>`,
    );
    return Object.assign(document.querySelector("lily-clipboard-copy-button")!, properties);
}

afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = "";
});

describe("ClipboardCopyButton copy, fallback and duration (tasks.md P85-T9)", () => {
    test("copy gives the text at click time and wins over text", async () => {
        const writeText = clipboard(() => Promise.resolve());
        copyHost('text="old"', { copy: async () => "new" });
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
        copyHost("", { copy: () => Promise.reject(failure), fallback: field }).addEventListener(
            "lily-error",
            (event) => errors.push((event as CustomEvent).detail.error),
        );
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
        copyHost('text="x" duration="500"');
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
        document.body.innerHTML =
            '<lily-splitter label="Width" value="256" min="208" max="400" unit-size="1"></lily-splitter>';
        document.body.firstElementChild!.addEventListener("splitter-commit", (event) =>
            commits.push((event as CustomEvent).detail.value),
        );
        await settle();
        expect(position()).toBe("256px");
        const separator = document.querySelector("lily-splitter")!;
        drag(separator, 260, 284);
        expect(separator.getAttribute("aria-valuenow")).toBe("280");
        expect(position()).toBe("280px");
        expect(commits).toEqual([280]);
    });

    test.each(["0", "-1", "wide"])("unit-size %s is an error", (size) => {
        const splitter = document.createElement("lily-splitter") as Splitter;
        splitter.setAttribute("unit-size", size);
        expect(() => splitter.connectedCallback()).toThrow(RangeError);
    });

    test("a copy button's duration that is not a number of milliseconds is an error", () => {
        const button = document.createElement("lily-clipboard-copy-button") as ClipboardCopyButton;
        button.setAttribute("duration", "soon");
        expect(() => button.connectedCallback()).toThrow(RangeError);
    });
});
