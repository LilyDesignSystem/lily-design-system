// quantity-input-div.test.js
// QuantityInputDiv component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("div.quantity-input-div");

describe("QuantityInputDiv", () => {
    it("renders the element with its base class", async () => {
        await mount("quantity-input-div");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("quantity-input-div")).toBe(true);
    });

    it("uses the div element", async () => {
        await mount("quantity-input-div");
        expect(el().tagName.toLowerCase()).toBe("div");
    });
    it("resets both parts without discarding edits on a cancelled reset", async () => {
        await mount("quantity-input-div");
        const form = document.createElement("form");
        document.body.append(form);
        form.append(el());
        const values = () => Array.from(new FormData(form).values());
        form.querySelector("input").value = "0";
        form.querySelector("select").value = "[lb_av]";
        form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
        form.reset();
        expect(values()).toEqual(["0", "[lb_av]"]);
        form.reset();
        expect(values()).toEqual(["", "kg"]);
    });
});
