import type { Type } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { afterEach, describe, expect, test, vi } from "vitest";

import { ClipboardCopyButton } from "./ClipboardCopyButton";
import { Splitter } from "./Splitter";
import { Tooltip } from "./Tooltip";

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

function make<T>(type: Type<T>, inputs: Record<string, unknown>) {
    const fixture = TestBed.createComponent(type);
    document.body.appendChild(fixture.nativeElement);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    return fixture;
}

afterEach(() => {
    vi.useRealTimers();
    TestBed.resetTestingModule();
});

describe("ClipboardCopyButton copy, fallback and duration (tasks.md P85-T9)", () => {
    test("copy gives the text at click time and wins over text", async () => {
        const writeText = clipboard(() => Promise.resolve());
        make(ClipboardCopyButton, { label: "Copy", ...{ text: "old", copy: async () => "new" } });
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
        make(ClipboardCopyButton, {
            label: "Copy",
            copy: () => Promise.reject(failure),
            fallback: field,
        }).componentInstance.copyError.subscribe((error) => errors.push(error));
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
        make(ClipboardCopyButton, { label: "Copy", ...{ text: "x", duration: 500 } });
        const after = async (ms: number) => {
            await vi.advanceTimersByTimeAsync(ms);
            TestBed.tick();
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
        make(Splitter, {
            label: "Width",
            value: 256,
            min: 208,
            max: 400,
            unitSize: 1,
        }).componentInstance.commit.subscribe((v) => commits.push(v));
        await settle();
        expect(position()).toBe("256px");
        const separator = document.querySelector(".splitter")!;
        drag(separator, 260, 284);
        TestBed.tick();
        expect(separator.getAttribute("aria-valuenow")).toBe("280");
        expect(position()).toBe("280px");
        expect(commits).toEqual([280]);
    });

    test("a value set from outside moves the position", async () => {
        const fixture = make(Splitter, { label: "Width", value: 256, max: 400, unitSize: 1 });
        fixture.componentRef.setInput("value", 300);
        fixture.detectChanges();
        await settle();
        expect(position()).toBe("300px");
    });
});

describe("Tooltip with the trigger element itself (tasks.md P85-T10)", () => {
    test("shows on its keyboard focus, and hides when the trigger is taken away", async () => {
        const button = document.body.appendChild(document.createElement("button"));
        const fixture = make(Tooltip, { label: "Save", trigger: button });
        await settle();
        expect(tip().hidden).toBe(true);
        button.focus();
        await settle();
        TestBed.tick();
        await settle();
        expect(tip().hidden).toBe(false);
        fixture.componentRef.setInput("trigger", null);
        fixture.detectChanges();
        await settle();
        expect(tip().hidden).toBe(true);
        button.remove();
    });
});
