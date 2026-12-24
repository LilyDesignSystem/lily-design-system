// slider.test.js
// Slider component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("input.slider");

describe("Slider", () => {
    it("renders the element with its base class", async () => {
        await mount("slider");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("slider")).toBe(true);
    });

    it("is a native range input at its initial value", async () => {
        await mount("slider");
        expect(el().type).toBe("range");
        expect(el().value).toBe("50");
        expect(el().getAttribute("data-value")).toBe("50");
    });
    it("two-way binds its value into data-value", async () => {
        await mount("slider");
        el().value = "80";
        el().dispatchEvent(new Event("input", { bubbles: true }));
        await tick();
        expect(el().getAttribute("data-value")).toBe("80");
    });
    it("tracks an external reset after mounting and preserves immediate edits", async () => {
        await mount("slider");
        const field = el();
        const form = document.body.appendChild(document.createElement("form"));
        form.id = "volume";
        field.name = "level";
        field.setAttribute("form", form.id);
        const move = (value) => {
            field.value = value;
            field.dispatchEvent(new Event("input", { bubbles: true }));
        };
        const read = () => [field.dataset.value, new FormData(form).get("level")];
        move("80");
        await tick();
        form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
        form.reset();
        await tick();
        expect(read()).toEqual(["80", "80"]);
        form.reset();
        move("70");
        await tick();
        expect(read()).toEqual(["70", "70"]);
        form.reset();
        await tick();
        expect(read()).toEqual(["50", "50"]);
    });
    it("follows a new owner and a tighter minimum on reset in the same task as an edit", async () => {
        await mount("slider");
        const field = el();
        const first = document.body.appendChild(document.createElement("form"));
        const second = document.body.appendChild(document.createElement("form"));
        first.id = "first";
        second.id = "second";
        field.setAttribute("form", first.id);
        field.min = "60";
        field.value = "75";
        field.dispatchEvent(new Event("input", { bubbles: true }));
        field.setAttribute("form", second.id);
        first.reset();
        await tick();
        expect(field.dataset.value).toBe("75");
        field.value = "85";
        field.dispatchEvent(new Event("input", { bubbles: true }));
        second.reset();
        await tick();
        expect([field.value, field.dataset.value]).toEqual(["60", "60"]);
    });
    it("keeps programmatic updates inside the native range without changing the reset default", async () => {
        await mount("slider");
        const field = el();
        const model = window.Alpine.$data(field);
        field.max = "75";
        model.value = 90;
        await tick();
        expect([model.value, field.value, field.dataset.value]).toEqual([75, "75", "75"]);
        expect(field.defaultValue).toBe("50");
    });
    it("ignores a disabled edit", async () => {
        await mount("slider");
        const field = el();
        field.disabled = true;
        field.value = "80";
        field.dispatchEvent(new Event("input", { bubbles: true }));
        await tick();
        expect(field.dataset.value).toBe("50");
    });
});
