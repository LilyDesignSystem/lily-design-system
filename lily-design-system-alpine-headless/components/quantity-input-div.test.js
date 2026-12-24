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
    it("submits both fields to the current owner and excludes a disabled group", async () => {
        await mount("quantity-input-div");
        const first = document.body.appendChild(document.createElement("form"));
        const second = document.body.appendChild(document.createElement("form"));
        second.id = "outside";
        const group = first.appendChild(document.createElement("fieldset"));
        group.append(el());
        const amount = group.querySelector("input");
        const unit = group.querySelector("select");
        amount.value = "0";
        unit.value = "[lb_av]";
        for (const field of [amount, unit]) field.setAttribute("form", second.id);
        first.reset();
        expect([...new FormData(first)]).toEqual([]);
        expect([...new FormData(second).values()]).toEqual(["0", "[lb_av]"]);
        group.disabled = true;
        expect([...new FormData(second)]).toEqual([]);
        second.reset();
        group.disabled = false;
        expect([...new FormData(second).values()]).toEqual(["", "kg"]);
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
