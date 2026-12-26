// quantity-input-div.test.js
// QuantityInputDiv component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, snippet, tick } from "../test/mount.js";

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
    it("reads the initial selection and leaves a fixed unit's constraints alone", async () => {
        const html = snippet("quantity-input-div")
            .replace("selected", "")
            .replace('value="[lb_av]"', 'value="[lb_av]" selected');
        await mount("quantity-input-div", html);
        expect(el().querySelector("input").max).toBe("660");
        await mount(
            "quantity-input-div",
            html.replace(
                /<select[\s\S]*?<\/select>/,
                '<span class="quantity-input-div-unit">kg</span>',
            ),
        );
        expect(el().querySelector("input").max).toBe("300");
    });
    it("checks the same number against the selected unit on input and change", async () => {
        await mount("quantity-input-div");
        const amount = el().querySelector("input");
        const unit = el().querySelector("select");
        amount.value = "350.5";
        expect(amount.validity.rangeOverflow).toBe(true);
        unit.value = "[lb_av]";
        unit.dispatchEvent(new Event("input", { bubbles: true }));
        expect(amount.max).toBe("660");
        expect(amount.checkValidity()).toBe(true);
        expect(amount.value).toBe("350.5");
        unit.value = "kg";
        unit.dispatchEvent(new Event("change", { bubbles: true }));
        expect(amount.validity.rangeOverflow).toBe(true);
        expect(amount.value).toBe("350.5");
    });
    it("removes absent limits and follows updated option data, including zero", async () => {
        await mount("quantity-input-div");
        const amount = el().querySelector("input");
        const unit = el().querySelector("select");
        const option = new Option("Custom", "custom");
        unit.add(option);
        unit.value = "custom";
        unit.dispatchEvent(new Event("change", { bubbles: true }));
        expect([amount.min, amount.max, amount.step]).toEqual(["", "", ""]);
        Object.assign(option.dataset, { min: "-10", max: "0", step: "0.25" });
        await tick();
        expect([amount.min, amount.max, amount.step]).toEqual(["-10", "0", "0.25"]);
        amount.value = "-0.3";
        expect(amount.validity.stepMismatch).toBe(true);
        option.remove();
        await tick();
        expect([amount.min, amount.max, amount.step]).toEqual(["0", "300", "0.1"]);
    });
    it("tracks external form resets and respects cancellation and a newer unit edit", async () => {
        await mount("quantity-input-div");
        const form = document.body.appendChild(document.createElement("form"));
        form.id = "outer";
        const amount = el().querySelector("input");
        const unit = el().querySelector("select");
        unit.setAttribute("form", form.id);
        const pounds = () => {
            unit.value = "[lb_av]";
            unit.dispatchEvent(new Event("change", { bubbles: true }));
        };
        pounds();
        form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
        form.reset();
        await tick();
        expect([unit.value, amount.max]).toEqual(["[lb_av]", "660"]);
        form.reset();
        pounds();
        await tick();
        expect([unit.value, amount.max]).toEqual(["[lb_av]", "660"]);
        form.reset();
        await tick();
        expect([unit.value, amount.max]).toEqual(["kg", "300"]);
    });
    it("stops updating the amount when Alpine destroys the group", async () => {
        await mount("quantity-input-div");
        const amount = el().querySelector("input");
        const unit = el().querySelector("select");
        el().remove();
        await tick();
        unit.value = "[lb_av]";
        unit.dispatchEvent(new Event("change", { bubbles: true }));
        unit.selectedOptions[0].dataset.max = "100";
        await tick();
        expect(amount.max).toBe("300");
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
