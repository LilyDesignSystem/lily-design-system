// currency-input.test.js
// CurrencyInput component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("input.currency-input");
const press = async (target, key, init = {}) => {
    target.dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }),
    );
    await tick();
};
const type = async (field, text) => {
    field.value = text;
    field.dispatchEvent(new Event("input", { bubbles: true }));
    await tick();
};

describe("CurrencyInput", () => {
    it("renders the element with its base class", async () => {
        await mount("currency-input");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("currency-input")).toBe(true);
    });

    it("is a decimal text field carrying its currency code", async () => {
        await mount("currency-input");
        expect(el().type).toBe("text");
        expect(el().getAttribute("inputmode")).toBe("decimal");
        expect(el().getAttribute("data-currency-code")).toBe("GBP");
    });
    it("keeps what was typed and marks what it cannot read", async () => {
        await mount("currency-input");
        await type(el(), "12,50");
        expect(el().value).toBe("12,50");
        expect(el().getAttribute("data-amount-invalid")).toBe("not-a-number");
        expect(el().getAttribute("aria-invalid")).toBe("true");
        await type(el(), "12.50");
        expect(el().hasAttribute("data-amount-invalid")).toBe(false);
    });
    it("reads a locale's decimal comma and holds the limits with the consumer's words", async () => {
        await mount(
            "currency-input",
            "<form><input class=\"currency-input\" x-data=\"lilyCurrencyInput('EUR', 1.5, 100, { locale: 'fr-FR', maxError: 'Trop' })\" x-bind=\"input\" /></form>",
        );
        await type(el(), "100,00");
        expect(el().validationMessage).toBe("");
        await type(el(), "100,01");
        expect(el().getAttribute("data-amount-out-of-range")).toBe("max");
        expect(el().validationMessage).toBe("Trop");
        await type(el(), "1,49");
        expect(el().getAttribute("data-amount-out-of-range")).toBe("min");
        expect(el().validationMessage).toBe("");
    });
    it("restores the default validity after reset without discarding a newer edit", async () => {
        await mount(
            "currency-input",
            '<form><input class="currency-input" value="5" x-data="lilyCurrencyInput(\'EUR\', 1, 10, { maxError: \'High\' })" x-bind="input" /></form>',
        );
        await type(el(), "?");
        const form = el().form;
        form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
        form.reset();
        await tick();
        expect(el().getAttribute("aria-invalid")).toBe("true");
        form.reset();
        await tick();
        await tick();
        expect(el().value).toBe("5");
        expect(el().hasAttribute("data-amount-invalid")).toBe(false);
        expect(el().hasAttribute("aria-invalid")).toBe(false);
        form.reset();
        await type(el(), "11");
        await tick();
        expect(el().validationMessage).toBe("High");
        expect(el().getAttribute("aria-invalid")).toBe("true");
    });
    it("checks the selected currency's precision without stripping typed digits", async () => {
        await mount(
            "currency-input",
            `<form><input class="currency-input" name="amount" value="١٢٫٥٠٠"
        x-data="lilyCurrencyInput('KWD', 0, 20, { locale: 'ar-KW-u-nu-arab' })" x-bind="input" /></form>`,
        );
        const field = el();
        await type(field, "١٫٢٣٤٥");
        expect(field.dataset.amountInvalid).toBe("decimals");
        expect(field.getAttribute("aria-invalid")).toBe("true");
        expect(new FormData(field.form).get("amount")).toBe("١٫٢٣٤٥");
        field.form.reset();
        await tick();
        await tick();
        expect(field.value).toBe("١٢٫٥٠٠");
        expect(field.dataset.amountInvalid).toBeUndefined();
        expect(field.hasAttribute("aria-invalid")).toBe(false);
        await type(field, "9".repeat(310));
        expect(field.dataset.amountInvalid).toBe("not-a-number");
        expect(field.dataset.amountOutOfRange).toBeUndefined();
    });
    it("flags aria-invalid outside min and max", async () => {
        await mount("currency-input");
        await type(el(), "150");
        expect(el().getAttribute("aria-invalid")).toBe("true");
        await type(el(), "50");
        expect(el().hasAttribute("aria-invalid")).toBe(false);
    });
    it("never defaults the currency code when the plugin is called without one", async () => {
        await mount(
            "currency-input",
            '<input class="currency-input" x-data="lilyCurrencyInput()" x-bind="input" />',
        );
        expect(el().hasAttribute("data-currency-code")).toBe(false);
    });
});
