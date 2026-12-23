// body-map.test.js
// BodyMap component test

const path = require("path");

describe("BodyMap", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "body-map.html"));
    });

    it("is a fieldset with a hidden drawing and a checkbox per region", async function () {
        await expect($("fieldset.body-map legend")).toHaveText("Where is the pain?");
        expect(await $(".body-map-figure").getAttribute("aria-hidden")).toBe("true");
        expect(await $$('input[type="checkbox"][name="sites"]').length).toBe(2);
    });

    it("Space toggles a region", async function () {
        const head = await $('input[value="head"]');
        await head.click();
        expect(await head.isSelected()).toBe(true);
        await browser.keys([" "]);
        expect(await head.isSelected()).toBe(false);
    });

    it("Tab and Space submit both regions and reset to the original choice", async function () {
        await browser.execute(() => {
            const form = document.createElement("form");
            document.body.append(form);
            form.append(document.querySelector(".body-map"));
            form.querySelector("input").defaultChecked = true;
        });
        await browser.keys(["Tab"]);
        await browser.keys(["Tab"]);
        await browser.keys([" "]);
        const values = await browser.execute(() => {
            const form = document.forms[0];
            const sites = () => new FormData(form).getAll("sites");
            form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
            form.reset();
            const both = sites();
            form.reset();
            return [both, sites()];
        });
        expect(values).toEqual([["head", "chest"], ["head"]]);
    });
});
