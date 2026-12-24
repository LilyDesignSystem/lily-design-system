// slider.test.js
// Slider component test

const path = require("path");

describe("Slider", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "slider.html"));
    });

    it("should render the input element with correct class", async function () {
        const el = await $("input.slider");
        await expect(el).toExist();
        const className = await el.getAttribute("class");
        expect(className).toContain("slider");
    });

    it("relies on the element's implicit role, with no explicit one", async function () {
        const el = await $("input.slider");
        const roleAttr = await el.getAttribute("role");
        expect(roleAttr).toBeNull();
    });

    it("steps fractionally from the restored value with the keyboard", async function () {
        const field = await $("input.slider");
        await browser.execute(() => {
            const input = document.querySelector("input.slider");
            const form = document.body.appendChild(document.createElement("form"));
            form.id = "owner";
            input.setAttribute("form", form.id);
            input.name = "speed";
            input.min = "100";
            input.max = "200";
            input.step = "0.25";
            input.defaultValue = "150.25";
            input.value = "190";
            form.reset();
            input.focus();
        });
        await browser.keys("ArrowUp");
        expect(await field.getValue()).toBe("150.5");
        await browser.keys("Home");
        expect(await field.getValue()).toBe("100");
        await browser.keys("End");
        expect(await field.getValue()).toBe("200");
    });

    it("should have an aria-label attribute", async function () {
        const el = await $("input.slider");
        const label = await el.getAttribute("aria-label");
        expect(label).not.toBeNull();
    });
});
