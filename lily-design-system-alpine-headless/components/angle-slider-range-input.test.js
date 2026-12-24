// angle-slider-range-input.test.js
// AngleSliderRangeInput component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("input.angle-slider-range-input");

describe("AngleSliderRangeInput", () => {
    it("renders the element with its base class", async () => {
        await mount("angle-slider-range-input");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("angle-slider-range-input")).toBe(true);
    });

    it("announces the numeric value and follows an external reset and a later edit", async () => {
        await mount("angle-slider-range-input");
        const field = el();
        expect(field.type).toBe("range");
        expect(field.getAttribute("aria-valuetext")).toBe("0°");
        const form = document.body.appendChild(document.createElement("form"));
        form.id = "rotation";
        field.setAttribute("form", form.id);
        field.name = "angle";
        const read = () => [new FormData(form).get("angle"), field.getAttribute("aria-valuetext")];
        const move = (value) => {
            field.value = value;
            field.dispatchEvent(new Event("input", { bubbles: true }));
        };
        window.Alpine.$data(field).suffix = " degrees";
        move("240");
        await tick();
        expect(read()).toEqual(["240", "240 degrees"]);
        form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
        form.reset();
        await tick();
        expect(read()).toEqual(["240", "240 degrees"]);
        form.reset();
        move("195");
        await tick();
        expect(read()).toEqual(["195", "195 degrees"]);
        form.reset();
        await tick();
        expect(read()).toEqual(["0", "0 degrees"]);
    });
});
