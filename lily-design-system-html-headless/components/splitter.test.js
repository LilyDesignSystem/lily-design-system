// splitter.test.js
// Splitter component test

const path = require("path");

describe("Splitter", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "splitter.html"));
    });

    it("should render the div element with correct class", async function () {
        const el = await $("div.splitter");
        await expect(el).toExist();
        const className = await el.getAttribute("class");
        expect(className).toContain("splitter");
    });

    it("should have an aria-label attribute", async function () {
        const el = await $("div.splitter");
        const label = await el.getAttribute("aria-label");
        expect(label).not.toBeNull();
    });
    it("collapses once per Enter press and leaves disabled positions alone", async function () {
        const positions = await browser.execute(() => {
            const bar = document.querySelector(".splitter");
            const press = (key, repeat = false) => {
                bar.dispatchEvent(
                    new KeyboardEvent("keydown", { key, repeat, bubbles: true, cancelable: true }),
                );
                return bar.getAttribute("aria-valuenow");
            };
            const values = [press("Enter"), press("Enter", true), press("Enter")];
            bar.setAttribute("aria-disabled", "true");
            values.push(press("ArrowRight"));
            return values;
        });
        expect(positions).toEqual(["0", "0", "50", "50"]);
    });
});
