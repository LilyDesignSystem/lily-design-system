// range-input.test.js
// RangeInput component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("input.range-input");

describe("RangeInput", () => {
    it("renders the element with its base class", async () => {
        await mount("range-input");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("range-input")).toBe(true);
    });

    it("uses the input element", async () => {
        await mount("range-input");
        expect(el().tagName.toLowerCase()).toBe("input");
    });
    it("retains cancelled edits and resets a disabled range with an external form", async () => {
        await mount("range-input");
        const form = document.body.appendChild(document.createElement("form"));
        try {
            form.id = "settings";
            const field = el();
            field.setAttribute("form", form.id);
            field.name = "speed";
            field.min = "100";
            field.max = "200";
            field.defaultValue = "150";
            const read = () => new FormData(form).get("speed");
            expect(read()).toBe("150");
            field.value = "175";
            form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
            form.reset();
            expect(read()).toBe("175");
            field.disabled = true;
            expect(read()).toBeNull();
            form.reset();
            field.disabled = false;
            expect(read()).toBe("150");
        } finally {
            form.remove();
        }
    });
});
