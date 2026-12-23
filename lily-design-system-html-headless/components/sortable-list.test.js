// sortable-list.test.js

const path = require("path");

describe("SortableList", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "sortable-list.html"));
    });

    it("allows a consumer to cancel one keyboard move and continue with the next", async function () {
        await browser.execute(() => {
            const button = document.querySelector('[aria-label="Move Milk down"]');
            button.focus();
            window.moves = [];
            button.addEventListener("click", (event) => event.preventDefault(), { once: true });
            document.addEventListener("move", (event) => window.moves.push(event.detail));
        });
        await browser.keys(" ");
        expect(await browser.execute(() => window.moves)).toEqual([]);
        await browser.keys("Enter");
        expect(await browser.execute(() => window.moves)).toEqual([{ from: 0, to: 1 }]);
        await expect(await $('button[aria-label="Move Milk down"]')).toBeFocused();
    });

    it("should move an item down with the keyboard and keep focus", async function () {
        const down = await $('button[aria-label="Move Milk down"]');
        await down.click();
        await browser.keys("Enter");
        const items = await $$("ol.sortable-list > li");
        await expect(await items[2].getText()).toContain("Milk");
        await expect(down).toBeFocused();
        await expect(down).toHaveAttribute("aria-disabled", "true");
    });
});
