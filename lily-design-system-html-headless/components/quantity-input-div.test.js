// quantity-input-div.test.js
// QuantityInputDiv component test

const path = require("path");

describe("QuantityInputDiv", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "quantity-input-div.html"));
    });

    it("is a named group with a labelled number and a labelled unit select", async function () {
        const root = await $("div.quantity-input-div");
        await expect(root).toExist();
        expect(await root.getAttribute("role")).toBe("group");
        expect(await root.getAttribute("aria-label")).toBe("Weight");
        const number = await $("#weight-magnitude");
        expect(await number.getAttribute("type")).toBe("number");
        expect(await number.getAttribute("max")).toBe("300");
        await expect($('label[for="weight-unit"]')).toExist();
    });

    it("resets both submitted fields and preserves an immediate edit", async function () {
        const values = await browser.execute(() => {
            const form = document.createElement("form");
            document.body.append(form);
            form.append(document.querySelector(".quantity-input-div"));
            const number = form.querySelector("input");
            const select = form.querySelector("select");
            number.value = "0";
            select.value = "[lb_av]";
            form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
            form.reset();
            const before = Array.from(new FormData(form).values());
            form.reset();
            number.value = "40";
            return [before, Array.from(new FormData(form).values())];
        });
        expect(values).toEqual([
            ["0", "[lb_av]"],
            ["40", "kg"],
        ]);
    });

    it("each unit's limits sit on its option, for the consumer's script", async function () {
        expect(await $('option[value="[lb_av]"]').getAttribute("data-max")).toBe("660");
    });
});
