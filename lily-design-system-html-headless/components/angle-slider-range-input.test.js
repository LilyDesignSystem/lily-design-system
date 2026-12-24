// angle-slider-range-input.test.js
// AngleSliderRangeInput component test

const path = require("path");

describe("AngleSliderRangeInput", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "angle-slider-range-input.html"));
    });

    it("should render the input element with correct class", async function () {
        const el = await $("input.angle-slider-range-input");
        await expect(el).toExist();
        const className = await el.getAttribute("class");
        expect(className).toContain("angle-slider-range-input");
    });

    it("submits the nearest angle step and returns to it after keyboard edits", async function () {
        const field = await $("input.angle-slider-range-input");
        await browser.execute(() => {
            const input = document.querySelector("input.angle-slider-range-input");
            const form = document.body.appendChild(document.createElement("form"));
            form.id = "rotation";
            input.name = "angle";
            input.setAttribute("form", form.id);
            input.step = "15";
            input.defaultValue = "187.5";
            form.reset();
            input.focus();
        });
        const read = () => browser.execute(() => new FormData(document.forms[0]).get("angle"));
        expect(await field.getValue()).toBe("195");
        await browser.keys("ArrowUp");
        expect(await read()).toBe("210");
        await browser.execute(() => document.forms[0].reset());
        expect(await read()).toBe("195");
    });

    it("should have an aria-label attribute", async function () {
        const el = await $("input.angle-slider-range-input");
        const label = await el.getAttribute("aria-label");
        expect(label).not.toBeNull();
    });
});
