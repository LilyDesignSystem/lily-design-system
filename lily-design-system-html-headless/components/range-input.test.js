// range-input.test.js
// RangeInput component test

const path = require("path");

describe("RangeInput", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "range-input.html"));
    });

    it("should render the input element with correct class", async function () {
        const el = await $("input.range-input");
        await expect(el).toExist();
        const className = await el.getAttribute("class");
        expect(className).toContain("range-input");
    });

    it("submits a stepped value and honors cancelled resets in an external form", async function () {
        const values = await browser.execute(() => {
            const field = document.querySelector("input.range-input");
            const form = document.body.appendChild(document.createElement("form"));
            form.id = "owner";
            field.setAttribute("form", form.id);
            field.name = "speed";
            field.min = "100";
            field.max = "200";
            field.step = "5";
            field.defaultValue = "150";
            form.reset();
            const read = () => new FormData(form).get("speed");
            const initial = read();
            field.value = "176";
            form.addEventListener("reset", (e) => e.preventDefault(), { once: true });
            form.reset();
            const retained = read();
            field.disabled = true;
            const missing = read();
            form.reset();
            field.disabled = false;
            return [initial, retained, missing, read()];
        });
        expect(values).toEqual(["150", "175", null, "150"]);
    });

    it("should have an aria-label attribute", async function () {
        const el = await $("input.range-input");
        const label = await el.getAttribute("aria-label");
        expect(label).not.toBeNull();
    });
});
