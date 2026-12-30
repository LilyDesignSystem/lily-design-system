import { describe, expect, test } from "vitest";
import { TestBed } from "@angular/core/testing";

import { Dial } from "./Dial";

describe("Dial", () => {
    test("renders the div root with the base class", () => {
        const fixture = TestBed.createComponent(Dial);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("div.dial");
        expect(el).toBeTruthy();
    });

    test("appends the className input to the root class list", () => {
        const fixture = TestBed.createComponent(Dial);
        fixture.componentRef.setInput("className", "extra");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("div.dial");
        expect(el).toBeTruthy();
        expect(el.classList.contains("extra")).toBe(true);
    });
});

function key(el: Element, k: string, init: KeyboardEventInit = {}) {
    const event = new KeyboardEvent("keydown", {
        key: k,
        bubbles: true,
        cancelable: true,
        ...init,
    });
    el.dispatchEvent(event);
    return event;
}

describe("Dial — slider semantics and keys", () => {
    function create(inputs: Record<string, unknown> = {}) {
        const fixture = TestBed.createComponent(Dial);
        for (const [k, v] of Object.entries({ label: "Volume", ...inputs }))
            fixture.componentRef.setInput(k, v);
        fixture.detectChanges();
        return { fixture, el: fixture.nativeElement.querySelector("div.dial") as HTMLElement };
    }

    test("is a labelled slider exposing value, min and max", () => {
        const { el } = create({ value: 5, min: 2, max: 9 });
        expect(el.getAttribute("role")).toBe("slider");
        expect(el.getAttribute("aria-valuenow")).toBe("5");
        expect(el.getAttribute("aria-valuemin")).toBe("2");
        expect(el.getAttribute("aria-valuemax")).toBe("9");
        expect(el.getAttribute("tabindex")).toBe("0");
    });

    test("Right/Up increase and Left/Down decrease by step, by 10 steps with Shift", () => {
        const { fixture, el } = create({ value: 50, step: 2 });
        const c = fixture.componentInstance;
        expect(key(el, "ArrowRight").defaultPrevented).toBe(true);
        expect(c.value()).toBe(52);
        key(el, "ArrowUp");
        expect(c.value()).toBe(54);
        key(el, "ArrowLeft");
        key(el, "ArrowDown");
        expect(c.value()).toBe(50);
        key(el, "ArrowRight", { shiftKey: true });
        expect(c.value()).toBe(70);
    });

    test("clamps to min/max; Home and End jump to them", () => {
        const { fixture, el } = create({ value: 98, min: 0, max: 100 });
        const c = fixture.componentInstance;
        key(el, "ArrowRight", { shiftKey: true });
        expect(c.value()).toBe(100);
        key(el, "Home");
        expect(c.value()).toBe(0);
        key(el, "ArrowDown");
        expect(c.value()).toBe(0);
        key(el, "End");
        expect(c.value()).toBe(100);
    });

    test("disabled ignores keys and leaves the tab order", () => {
        const { fixture, el } = create({ disabled: true, value: 3 });
        expect(el.getAttribute("tabindex")).toBe("-1");
        expect(key(el, "ArrowRight").defaultPrevented).toBe(false);
        expect(fixture.componentInstance.value()).toBe(3);
    });
});

describe("Dial and modifier keys", () => {
    test("leaves Alt, Ctrl and Meta to the browser", async () => {
        const fixture = TestBed.createComponent(Dial);
        fixture.detectChanges();
        // With Alt, Ctrl or Meta held the key is the browser's (tasks.md P69-T2).
        const el = document.querySelector<HTMLElement>(".dial")!;
        const before = el.getAttribute("aria-valuenow");
        for (const modifier of ["altKey", "ctrlKey", "metaKey"]) {
            const event = new KeyboardEvent("keydown", {
                key: "ArrowUp",
                bubbles: true,
                cancelable: true,
                [modifier]: true,
            });
            el.dispatchEvent(event);
            expect(event.defaultPrevented).toBe(false);
        }
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(el.getAttribute("aria-valuenow")).toBe(before);
    });
});

describe("Dial in right-to-left", () => {
    // The horizontal arrows swap where the computed direction is rtl, as in the other components (tasks.md P68-T2);
    // up and down do not.
    test("swaps the left and right arrows, not up and down", () => {
        const fixture = TestBed.createComponent(Dial);
        fixture.componentRef.setInput("label", "Volume");
        fixture.componentRef.setInput("value", 50);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("div.dial") as HTMLElement;
        const c = fixture.componentInstance;
        el.style.direction = "rtl";
        key(el, "ArrowLeft");
        expect(c.value()).toBe(51);
        key(el, "ArrowRight");
        expect(c.value()).toBe(50);
        key(el, "ArrowUp");
        expect(c.value()).toBe(51);
    });
});

test.each([0.2, 2])(
    "the keyboard starts from the displayed bounded value for %s and preserves fractional precision",
    async (initial) => {
        const fixture = TestBed.createComponent(Dial);
        for (const [name, value] of Object.entries({
            label: "Gain",
            value: initial,
            step: 0.1,
            min: 0,
            max: 1,
        }))
            fixture.componentRef.setInput(name, value);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("div.dial") as HTMLElement;
        const press = (key: string, init: KeyboardEventInit = {}) =>
            !el.dispatchEvent(
                new KeyboardEvent("keydown", { bubbles: true, cancelable: true, key, ...init }),
            );
        const start = initial === 2 ? "1" : "0.2";
        expect(el.getAttribute("aria-valuenow")).toBe(start);
        expect(press("ArrowDown", { isComposing: true })).toBe(false);
        expect(el.getAttribute("aria-valuenow")).toBe(start);
        expect(press(initial === 2 ? "ArrowDown" : "ArrowUp")).toBe(true);
        fixture.detectChanges();
        expect(el.getAttribute("aria-valuenow")).toBe(initial === 2 ? "0.9" : "0.3");
    },
);

test("legacy composition and keys in inactive groups never move the dial", () => {
    const fixture = TestBed.createComponent(Dial);
    for (const [key, value] of Object.entries({ label: "Volume", value: 20 }))
        fixture.componentRef.setInput(key, value);
    fixture.detectChanges();
    const dial: HTMLElement = fixture.nativeElement.querySelector(".dial");
    const press = (keyCode: number) => {
        const event = new KeyboardEvent("keydown", {
            key: "End",
            bubbles: true,
            cancelable: true,
            keyCode,
        });
        dial.dispatchEvent(event);
        expect(event.defaultPrevented).toBe(false);
    };
    press(229);
    for (const attribute of ["inert", "hidden"]) {
        dial.setAttribute(attribute, "");
        press(0);
        dial.removeAttribute(attribute);
    }
    expect(dial.getAttribute("aria-valuenow")).toBe("20");
});

test("reversed limits expose only the minimum position", () => {
    const fixture = TestBed.createComponent(Dial);
    for (const [key, value] of Object.entries({ label: "Volume", min: 12, max: 5, value: 7 }))
        fixture.componentRef.setInput(key, value);
    fixture.detectChanges();
    const dial: HTMLElement = fixture.nativeElement.querySelector(".dial");
    expect(
        ["aria-valuemin", "aria-valuemax", "aria-valuenow"].map((a) => dial.getAttribute(a)),
    ).toEqual(["12", "12", "12"]);
});

test("an aria-disabled dial is outside the tab order and leaves keys alone", () => {
    const fixture = TestBed.createComponent(Dial);
    for (const [key, value] of Object.entries({
        label: "Volume",
        value: 20,
        "aria-disabled": "true",
    }))
        fixture.componentRef.setInput(key, value);
    fixture.detectChanges();
    const dial: HTMLElement = fixture.nativeElement.querySelector(".dial");
    expect(dial.tabIndex).toBe(-1);
    const event = new KeyboardEvent("keydown", { key: "End", bubbles: true, cancelable: true });
    dial.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
    expect(dial.getAttribute("aria-valuenow")).toBe("20");
});

test("--dial-value is the position within the range", () => {
    const fixture = TestBed.createComponent(Dial);
    for (const [key, value] of Object.entries({ label: "Volume", value: 30, min: 20, max: 60 }))
        fixture.componentRef.setInput(key, value);
    fixture.detectChanges();
    const dial: HTMLElement = fixture.nativeElement.querySelector(".dial");
    expect(dial.style.getPropertyValue("--dial-value")).toBe("25");
    dial.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    fixture.detectChanges();
    expect(dial.style.getPropertyValue("--dial-value")).toBe("27.5");
});
