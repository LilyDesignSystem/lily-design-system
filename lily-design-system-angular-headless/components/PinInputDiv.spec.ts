import { describe, expect, test } from "vitest";
import { TestBed } from "@angular/core/testing";

import { PinInputDiv } from "./PinInputDiv";

describe("PinInputDiv", () => {
    test("renders the div root with the base class", () => {
        const fixture = TestBed.createComponent(PinInputDiv);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("div.pin-input-div");
        expect(el).toBeTruthy();
    });

    test("appends the className input to the root class list", () => {
        const fixture = TestBed.createComponent(PinInputDiv);
        fixture.componentRef.setInput("className", "extra");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("div.pin-input-div");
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

describe("PinInputDiv — boxes, digits and keys", () => {
    function create(inputs: Record<string, unknown> = {}) {
        const fixture = TestBed.createComponent(PinInputDiv);
        for (const [k, v] of Object.entries({ label: "PIN", ...inputs }))
            fixture.componentRef.setInput(k, v);
        fixture.detectChanges();
        const boxes = () =>
            Array.from(fixture.nativeElement.querySelectorAll("input")) as HTMLInputElement[];
        const type = (i: number, v: string) => {
            const b = boxes()[i];
            b.value = v;
            b.dispatchEvent(new Event("input", { bubbles: true }));
            fixture.detectChanges();
        };
        return { fixture, boxes, type };
    }

    test("is a labelled group with `length` numeric single-character boxes", () => {
        const { fixture, boxes } = create({ length: 6 });
        expect(
            fixture.nativeElement.querySelector("[role='group']").getAttribute("aria-label"),
        ).toBe("PIN");
        expect(boxes()).toHaveLength(6);
        expect(boxes()[0].getAttribute("inputmode")).toBe("numeric");
        expect(boxes()[0].getAttribute("maxlength")).toBe("1");
    });

    test("each box is named by digitLabel(position, length), else by label", () => {
        const a = create({ length: 3 });
        expect(a.boxes()[1].getAttribute("aria-label")).toBe("PIN");
        const b = create({
            length: 3,
            digitLabel: (n: number, total: number) => `Digit ${n} of ${total}`,
        });
        expect(b.boxes()[1].getAttribute("aria-label")).toBe("Digit 2 of 3");
    });

    test("typing a digit stores it, moves focus to the next box and updates value", () => {
        const { fixture, boxes, type } = create({ length: 4 });
        document.body.appendChild(fixture.nativeElement);
        boxes()[0].focus();
        type(0, "4");
        expect(document.activeElement).toBe(boxes()[1]);
        type(1, "2");
        expect(fixture.componentInstance.value()).toBe("42");
        fixture.nativeElement.remove();
    });

    test("a non-digit is rejected and the box keeps its previous content", () => {
        const { fixture, boxes, type } = create();
        type(0, "7");
        type(0, "x");
        expect(boxes()[0].value).toBe("7");
        expect(fixture.componentInstance.value()).toBe("7");
    });

    test("an initial value fills the boxes (digits only)", () => {
        const { boxes } = create({ value: "12a4", length: 4 });
        expect(boxes().map((b) => b.value)).toEqual(["1", "2", "", "4"]);
    });

    test("Backspace on an empty box moves back and clears the previous digit", () => {
        const { fixture, boxes, type } = create({ length: 3 });
        document.body.appendChild(fixture.nativeElement);
        type(0, "1");
        boxes()[1].focus();
        key(boxes()[1], "Backspace");
        fixture.detectChanges();
        expect(document.activeElement).toBe(boxes()[0]);
        expect(fixture.componentInstance.value()).toBe("");
        fixture.nativeElement.remove();
    });

    test("ArrowLeft/ArrowRight move between boxes and stop at the ends", () => {
        const { fixture, boxes } = create({ length: 3 });
        document.body.appendChild(fixture.nativeElement);
        boxes()[1].focus();
        key(boxes()[1], "ArrowRight");
        expect(document.activeElement).toBe(boxes()[2]);
        key(boxes()[2], "ArrowRight");
        expect(document.activeElement).toBe(boxes()[2]);
        key(boxes()[2], "ArrowLeft");
        key(boxes()[1], "ArrowLeft");
        expect(document.activeElement).toBe(boxes()[0]);
        key(boxes()[0], "ArrowLeft");
        expect(document.activeElement).toBe(boxes()[0]);
        fixture.nativeElement.remove();
    });

    test("resizing accepts autofill in new boxes and discards removed digits", () => {
        const { fixture, boxes, type } = create({ length: 2, value: "1" });
        const resize = (length: number) => {
            fixture.componentRef.setInput("length", length);
            fixture.detectChanges();
        };
        resize(4);
        type(2, "78");
        expect(fixture.componentInstance.value()).toBe("178");
        resize(3);
        expect(fixture.componentInstance.value()).toBe("17");
        resize(4);
        expect(boxes().map((b) => b.value)).toEqual(["1", "", "7", ""]);
    });

    test("disabled disables every box", () => {
        const { boxes } = create({ disabled: true });
        expect(boxes().every((b) => b.disabled)).toBe(true);
    });
});

describe("PinInputDiv in right-to-left", () => {
    // The horizontal arrows swap where the computed direction is rtl (tasks.md P68-T1).
    test("swaps the left and right arrows", () => {
        const fire = (el: Element, key: string) =>
            el.dispatchEvent(
                new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
            );
        const fixture = TestBed.createComponent(PinInputDiv);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("div.pin-input-div") as HTMLElement;
        const inputs = [...el.querySelectorAll<HTMLInputElement>("input")];
        for (const input of inputs) input.style.direction = "rtl";
        inputs[0].focus();
        fire(inputs[0], "ArrowLeft");
        expect(document.activeElement).toBe(inputs[1]);
        fire(inputs[1], "ArrowRight");
        expect(document.activeElement).toBe(inputs[0]);
    });
});

test.each(["reset", "cancel", "backspace", "composition", "autofill"])(
    "digit boxes keep their positions across %s",
    async (mode) => {
        const form = document.body.appendChild(document.createElement("form"));
        const fixture = TestBed.createComponent(PinInputDiv);
        form.append(fixture.nativeElement);
        fixture.componentRef.setInput("label", "Code");
        fixture.componentRef.setInput("value", "123");
        fixture.detectChanges();
        const read = () => fixture.componentInstance.value();
        try {
            const boxes = Array.from(form.querySelectorAll<HTMLInputElement>("input"));

            const edit = async (i: number, value: string) => {
                boxes[i].value = value;
                boxes[i].dispatchEvent(new Event("input", { bubbles: true }));
                fixture.detectChanges();
            };
            await edit(0, "9");
            await edit(3, "8");
            expect(read()).toBe("9238");
            const last = boxes[3];
            last.focus();
            if (mode === "composition") {
                for (const init of [{ isComposing: true }, { keyCode: 229 }]) {
                    const event = new KeyboardEvent("keydown", {
                        key: "Backspace",
                        bubbles: true,
                        cancelable: true,
                        ...init,
                    });
                    last.dispatchEvent(event);
                    expect(event.defaultPrevented).toBe(false);
                }
                last.dispatchEvent(
                    new KeyboardEvent("keydown", {
                        key: "ArrowLeft",
                        shiftKey: true,
                        bubbles: true,
                    }),
                );
                fixture.detectChanges();
                expect(document.activeElement).toBe(last);
                expect(boxes.map((box) => box.value)).toEqual(["9", "2", "3", "8"]);
                return;
            }
            if (mode === "cancel")
                form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
            form.reset();
            if (mode === "autofill") {
                // A cancelled second reset must not hide the completed one.
                form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
                form.reset();
                await edit(1, "6540");
                expect(read()).toBe("1654");
                await new Promise((resolve) => setTimeout(resolve, 0));
                fixture.detectChanges();

                expect(boxes.map((box) => box.value)).toEqual(["1", "6", "5", "4"]);
                expect(document.activeElement).toBe(last);
                return;
            }
            if (mode === "backspace") {
                const event = new KeyboardEvent("keydown", {
                    key: "Backspace",
                    cancelable: true,
                    bubbles: true,
                });
                last.dispatchEvent(event);
                fixture.detectChanges();
                expect(event.defaultPrevented).toBe(true);
                expect(document.activeElement).toBe(boxes[2]);
            } else {
                await edit(1, "7");
                expect(read()).toBe(mode === "cancel" ? "9738" : "173");
            }
            await new Promise((resolve) => setTimeout(resolve, 0));
            fixture.detectChanges();
            const expected =
                mode === "cancel"
                    ? ["9", "7", "3", "8"]
                    : mode === "backspace"
                      ? ["1", "2", "", ""]
                      : ["1", "7", "3", ""];
            expect(boxes.map((box) => box.value)).toEqual(expected);
            expect(read()).toBe(expected.join(""));
        } finally {
            form.remove();
        }
    },
);
