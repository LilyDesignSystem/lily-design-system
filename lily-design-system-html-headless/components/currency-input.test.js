// currency-input.test.js
// CurrencyInput component test

const path = require("path");

describe("CurrencyInput", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "currency-input.html"));
    });

    it("should render the input element with correct class", async function () {
        const el = await $("input.currency-input");
        await expect(el).toExist();
        const className = await el.getAttribute("class");
        expect(className).toContain("currency-input");
    });

    it("should have an aria-label attribute", async function () {
        const el = await $("input.currency-input");
        const label = await el.getAttribute("aria-label");
        expect(label).not.toBeNull();
    });

    it("should carry a data-currency-code attribute the consumer fills, never defaulted to USD", async function () {
        const el = await $("input.currency-input");
        const code = await el.getAttribute("data-currency-code");
        expect(code).not.toBeNull();
        expect(code).not.toBe("USD");
    });

    it("submits a decimal comma as typed after resetting an externally owned field", async function () {
        const values = await browser.execute(() => {
            const form = document.body.appendChild(document.createElement("form"));
            form.id = "payment";
            const input = document.querySelector("input.currency-input");
            input.setAttribute("form", form.id);
            input.name = "amount";
            input.defaultValue = "12,50";
            input.value = "9,25";
            form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
            form.reset();
            const kept = new FormData(form).get("amount");
            form.reset();
            return [kept, new FormData(form).get("amount")];
        });
        expect(values).toEqual(["9,25", "12,50"]);
    });

    it("keeps localized digits and trailing zeros in form data without submitting disabled fields", async function () {
        const submitted = await browser.execute(() => {
            const form = document.body.appendChild(document.createElement("form"));
            const field = form.appendChild(document.querySelector(".currency-input"));
            field.name = "amount";
            field.dataset.currencyCode = "KWD";
            field.value = "١٢٫٥٠٠";
            const value = new FormData(form).get("amount");
            field.disabled = true;
            return [field.inputMode, field.type, value, new FormData(form).has("amount")];
        });
        expect(submitted).toEqual(["decimal", "text", "١٢٫٥٠٠", false]);
    });
});
