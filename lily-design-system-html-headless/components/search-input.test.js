// search-input.test.js
// SearchInput component test

const path = require("path");

describe("SearchInput", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "search-input.html"));
    });

    it("should render the input element with correct class", async function () {
        const el = await $("input.search-input");
        await expect(el).toExist();
        const className = await el.getAttribute("class");
        expect(className).toContain("search-input");
    });

    it("relies on the element's implicit role, with no explicit one", async function () {
        const el = await $("input.search-input");
        const roleAttr = await el.getAttribute("role");
        expect(roleAttr).toBeNull();
    });

    it("should have an aria-label attribute", async function () {
        const el = await $("input.search-input");
        const label = await el.getAttribute("aria-label");
        expect(label).not.toBeNull();
    });

    it("Escape clears the text, fires input and stops there (tasks.md P96-T60)", async function () {
        const input = await $("input.search-input");
        await browser.execute(function () {
            window.inputs = 0;
            window.outside = 0;
            document.querySelector("input.search-input").addEventListener("input", function () {
                window.inputs += 1;
            });
            document.body.addEventListener("keydown", function (event) {
                if (event.key === "Escape") window.outside += 1;
            });
        });
        await input.setValue("flu");
        await browser.execute(function () {
            window.inputs = 0;
        });
        await input.click();
        await browser.keys("Escape");
        expect(await input.getValue()).toBe("");
        expect(await browser.execute(() => [window.inputs, window.outside])).toEqual([1, 0]);
    });
});
