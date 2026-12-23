// numeric-rating-scale-picker.test.js
// NumericRatingScalePicker component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("fieldset.numeric-rating-scale-picker");

describe("NumericRatingScalePicker", () => {
    it("renders the element with its base class", async () => {
        await mount("numeric-rating-scale-picker");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("numeric-rating-scale-picker")).toBe(true);
    });

    it("uses the fieldset element", async () => {
        await mount("numeric-rating-scale-picker");
        expect(el().tagName.toLowerCase()).toBe("fieldset");
    });
    it("submits zero, preserves it on cancellation and clears the unanswered scale on reset", async () => {
        await mount("numeric-rating-scale-picker");
        const form = document.createElement("form");
        document.body.append(form);
        form.append(el());
        const zero = form.querySelector('input[value="0"]');
        const { default: userEvent } = await import("@testing-library/user-event");
        const user = userEvent.setup();
        await user.tab();
        expect(document.activeElement).toBe(zero);
        await user.keyboard("{ArrowRight}");
        expect(new FormData(form).getAll(zero.name)).toEqual(["1"]);
        await user.keyboard("{ArrowLeft}");
        expect(document.activeElement).toBe(zero);
        form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
        form.reset();
        expect(new FormData(form).getAll(zero.name)).toEqual(["0"]);
        form.reset();
        expect(new FormData(form).has(zero.name)).toBe(false);
    });
});
