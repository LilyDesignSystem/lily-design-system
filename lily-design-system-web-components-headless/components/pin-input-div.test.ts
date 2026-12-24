import { afterEach, describe, expect, test } from "vitest";

import { PinInputDiv } from "./pin-input-div.js";

if (!customElements.get("lily-pin-input-div")) {
    customElements.define("lily-pin-input-div", PinInputDiv);
}

afterEach(() => {
    document.body.innerHTML = "";
});

function render(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}

describe("PinInputDiv", () => {
    test("the custom element itself is the group (self-is-the-wrapper)", () => {
        const host = render('<lily-pin-input-div label="Enter PIN"></lily-pin-input-div>');

        expect(host.className).toBe("pin-input-div");
        expect(host.getAttribute("role")).toBe("group");
        expect(host.getAttribute("aria-label")).toBe("Enter PIN");
    });

    test("defaults to 4 digit inputs, each named by the group's label (no English default)", () => {
        const host = render('<lily-pin-input-div label="Enter PIN"></lily-pin-input-div>');
        const inputs = host.querySelectorAll("input");

        expect(inputs.length).toBe(4);
        expect(inputs[0]!.getAttribute("aria-label")).toBe("Enter PIN");
        expect(inputs[3]!.getAttribute("aria-label")).toBe("Enter PIN");
    });

    test("digitLabel supplies positional labels, before or after connect", () => {
        const host = render(
            '<lily-pin-input-div label="Enter PIN"></lily-pin-input-div>',
        ) as unknown as PinInputDiv;
        host.digitLabel = (n, of) => `Digit ${n} of ${of}`;
        const inputs = (host as unknown as HTMLElement).querySelectorAll("input");
        expect(inputs[0]!.getAttribute("aria-label")).toBe("Digit 1 of 4");
        expect(inputs[3]!.getAttribute("aria-label")).toBe("Digit 4 of 4");
    });

    test("length overrides the number of digit inputs", () => {
        const host = render(
            '<lily-pin-input-div label="Verification code" length="6"></lily-pin-input-div>',
        );

        expect(host.querySelectorAll("input").length).toBe(6);
    });

    test("each digit input has inputmode=numeric and maxlength=1", () => {
        const host = render('<lily-pin-input-div label="Enter PIN"></lily-pin-input-div>');
        const input = host.querySelector("input") as HTMLInputElement;

        expect(input.inputMode).toBe("numeric");
        expect(input.maxLength).toBe(1);
    });

    test("seeds each digit from the initial value", () => {
        const host = render(
            '<lily-pin-input-div label="Enter PIN" value="12"></lily-pin-input-div>',
        );
        const inputs = host.querySelectorAll("input") as NodeListOf<HTMLInputElement>;

        expect(inputs[0]!.value).toBe("1");
        expect(inputs[1]!.value).toBe("2");
        expect(inputs[2]!.value).toBe("");
    });

    test("disabled propagates to every digit input", () => {
        const host = render('<lily-pin-input-div label="Enter PIN" disabled></lily-pin-input-div>');
        const inputs = host.querySelectorAll("input") as NodeListOf<HTMLInputElement>;

        inputs.forEach((input) => expect(input.disabled).toBe(true));
    });

    test("digit entry auto-focuses the next input", () => {
        const host = render('<lily-pin-input-div label="Enter PIN"></lily-pin-input-div>');
        const inputs = host.querySelectorAll("input") as NodeListOf<HTMLInputElement>;

        inputs[0]!.value = "1";
        inputs[0]!.dispatchEvent(new Event("input", { bubbles: true }));

        expect(document.activeElement).toBe(inputs[1]);
    });

    test("non-numeric input is rejected", () => {
        const host = render('<lily-pin-input-div label="Enter PIN"></lily-pin-input-div>');
        const input = host.querySelector("input") as HTMLInputElement;

        input.value = "a";
        input.dispatchEvent(new Event("input", { bubbles: true }));

        expect(input.value).toBe("");
    });

    test("Backspace on an empty input clears and focuses the previous input", () => {
        const host = render(
            '<lily-pin-input-div label="Enter PIN" value="12"></lily-pin-input-div>',
        );
        const inputs = host.querySelectorAll("input") as NodeListOf<HTMLInputElement>;
        inputs[2]!.focus();

        inputs[2]!.dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace", bubbles: true }));

        expect(document.activeElement).toBe(inputs[1]);
        expect(inputs[1]!.value).toBe("");
    });

    test("ArrowLeft and ArrowRight move focus between digits", () => {
        const host = render('<lily-pin-input-div label="Enter PIN"></lily-pin-input-div>');
        const inputs = host.querySelectorAll("input") as NodeListOf<HTMLInputElement>;
        inputs[1]!.focus();

        inputs[1]!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
        expect(document.activeElement).toBe(inputs[0]);

        inputs[0]!.dispatchEvent(
            new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
        );
        expect(document.activeElement).toBe(inputs[1]);
    });

    test("exposes a combined, bindable value property", () => {
        const host = render(
            '<lily-pin-input-div label="Enter PIN" value="12"></lily-pin-input-div>',
        ) as unknown as PinInputDiv;

        expect(host.value).toBe("12");
        host.value = "9876";
        const inputs = host.querySelectorAll("input") as NodeListOf<HTMLInputElement>;
        expect(inputs[0]!.value).toBe("9");
        expect(host.value).toBe("9876");
    });
});

describe("form reset", () => {
    test("a form reset restores the initial digits, not empty fields", () => {
        const form = document.createElement("form");
        form.innerHTML = `<lily-pin-input-div label="PIN" length="2" value="1"></lily-pin-input-div>`;
        document.body.appendChild(form);
        const el = form.querySelector("lily-pin-input-div") as PinInputDiv;
        el.value = "17";
        expect(el.value).toBe("17");
        form.reset();
        expect(el.value).toBe("1");
    });
});

describe("PinInputDiv follows its attributes (P50-T28)", () => {
    test("events from replaced boxes leave the resized code and focus alone", () => {
        const host = render(
            '<lily-pin-input-div label="Code" value="1234"></lily-pin-input-div>',
        ) as PinInputDiv;
        const previous = host.querySelectorAll("input");
        host.setAttribute("length", "2");
        const first = host.querySelector("input")!;
        first.focus();
        previous[0].value = "987";
        previous[0].dispatchEvent(new Event("input"));
        const backspace = new KeyboardEvent("keydown", { key: "Backspace", cancelable: true });
        previous[1].dispatchEvent(backspace);
        expect(host.value).toBe("12");
        expect(backspace.defaultPrevented).toBe(false);
        expect(document.activeElement).toBe(first);
    });

    test("shows a change to label, value, disabled and class; a new length keeps the digits typed", () => {
        const host = render('<lily-pin-input-div label="Old" length="4"></lily-pin-input-div>');
        const inputs = () => Array.from(host.querySelectorAll("input"));
        inputs()[0].value = "7";
        inputs()[1].value = "3";
        host.setAttribute("label", "Code");
        host.setAttribute("value", "1234");
        host.setAttribute("disabled", "");
        host.setAttribute("class", "wide");
        expect(host.className).toBe("pin-input-div wide");
        expect(host.getAttribute("aria-label")).toBe("Code");
        expect(inputs()[0].getAttribute("aria-label")).toBe("Code");
        expect(
            inputs()
                .map((i) => i.value)
                .join(""),
        ).toBe("7334");
        expect(inputs().every((i) => i.disabled)).toBe(true);
        host.setAttribute("length", "6");
        expect(inputs()).toHaveLength(6);
        expect(
            inputs()
                .map((i) => i.value)
                .join(""),
        ).toBe("7334");
        expect(inputs().every((i) => i.disabled)).toBe(true);
    });
});

describe("PinInputDiv in right-to-left", () => {
    // The horizontal arrows swap where the computed direction is rtl (tasks.md P68-T1).
    test("swaps the left and right arrows", () => {
        const fire = (el: Element, key: string) =>
            el.dispatchEvent(
                new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
            );
        document.body.innerHTML = '<lily-pin-input-div label="PIN"></lily-pin-input-div>';
        const inputs = [...document.querySelectorAll<HTMLInputElement>("input")];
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
        form.innerHTML = '<lily-pin-input-div label="Code" value="123"></lily-pin-input-div>';
        const read = () => (form.firstElementChild as PinInputDiv).value;
        try {
            const boxes = Array.from(form.querySelectorAll<HTMLInputElement>("input"));

            const edit = async (i: number, value: string) => {
                boxes[i].value = value;
                boxes[i].dispatchEvent(new Event("input", { bubbles: true }));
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

                expect(event.defaultPrevented).toBe(true);
                expect(document.activeElement).toBe(boxes[2]);
            } else {
                await edit(1, "7");
                expect(read()).toBe(mode === "cancel" ? "9738" : "173");
            }
            await new Promise((resolve) => setTimeout(resolve, 0));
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
