import { describe, it, expect } from "vitest";
import { render } from "../../test/render.js";
import { autoInit } from "../widget-init.js";
import { on } from "../../test/keys.js";

describe("pin-input-div", () => {
    it("renders a group of single-digit inputs", () => {
        const { document } = render("pin-input-div", {
            id: "pin",
            label: "Verification code",
            length: 4,
        });
        const wrap = document.querySelector("div.pin-input-div");
        expect(wrap).toBeTruthy();
        expect(wrap.getAttribute("role")).toBe("group");
        expect(wrap.getAttribute("aria-label")).toBe("Verification code");
        expect(wrap.getAttribute("data-pin-length")).toBe("4");
        expect(wrap.querySelectorAll("input").length).toBe(4);
    });

    it("defaults to 6 inputs", () => {
        const { document } = render("pin-input-div", { id: "pin" });
        expect(document.querySelectorAll("input").length).toBe(6);
    });

    it("pre-fills inputs from value", () => {
        const { document } = render("pin-input-div", {
            id: "pin",
            length: 4,
            value: "12",
        });
        const inputs = document.querySelectorAll("input");
        expect(inputs[0].getAttribute("value")).toBe("1");
        expect(inputs[1].getAttribute("value")).toBe("2");
        expect(inputs[2].getAttribute("value")).toBe("");
    });

    it("contains no <style> or <script> tags", () => {
        const { html } = render("pin-input-div", { id: "pin" });
        expect(html).not.toContain("<style");
        expect(html).not.toContain("<script");
    });

    it("without digitLabel, names each input by the group's label — no English default", () => {
        const { document } = render("pin-input-div", { id: "pin", label: "Código", length: 2 });
        const labels = [...document.querySelectorAll("input")].map((input) =>
            input.getAttribute("aria-label"),
        );
        expect(labels).toEqual(["Código", "Código"]);
    });

    it("digitLabel fills in {position} and {length}", () => {
        const { document } = render("pin-input-div", {
            id: "pin",
            label: "PIN",
            length: 4,
            digitLabel: "Digit {position} of {length}",
        });
        const inputs = document.querySelectorAll("input");
        expect(inputs[0].getAttribute("aria-label")).toBe("Digit 1 of 4");
        expect(inputs[3].getAttribute("aria-label")).toBe("Digit 4 of 4");
    });
});

describe("pin-input-div keys", () => {
    it("moves with the arrows and clears with Backspace", () => {
        const { document } = render("pin-input-div", { label: "Code", length: 3 });
        autoInit(document);
        const [one, two] = document.querySelectorAll("input");
        on(one).press("ArrowRight");
        expect(document.activeElement).toBe(two);
        on(two).press("ArrowLeft");
        expect(document.activeElement).toBe(one);
        one.value = "7";
        on(one).press("Backspace");
        expect(one.value).toBe("");
        on(two).press("Backspace");
        expect(document.activeElement).toBe(one);
    });
});

describe("pin-input-div in right-to-left", () => {
    // The horizontal arrows swap where the computed direction is rtl (tasks.md P68-T1).
    it("swaps the left and right arrows", () => {
        const { document } = render("pin-input-div", { label: "Code", length: 3 });
        autoInit(document);
        const [one, two] = document.querySelectorAll("input");
        one.style.direction = two.style.direction = "rtl";
        on(one).press("ArrowLeft");
        expect(document.activeElement).toBe(two);
        on(two).press("ArrowRight");
        expect(document.activeElement).toBe(one);
    });
});

it.each(["reset", "cancel", "backspace", "composition", "autofill"])(
    "digit boxes keep their positions across %s",
    async (mode) => {
        const { document } = render("pin-input-div", { label: "Code", value: "123", length: 4 });
        const form = document.body.appendChild(document.createElement("form"));
        const root = document.querySelector(".pin-input-div");
        form.append(root);
        autoInit(document);
        const { Event, KeyboardEvent } = document.defaultView;
        const read = () => root.dataset.value;
        try {
            const boxes = Array.from(form.querySelectorAll("input"));

            const edit = async (i, value) => {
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
