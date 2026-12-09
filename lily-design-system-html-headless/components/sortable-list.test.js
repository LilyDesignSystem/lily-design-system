// sortable-list.test.js

const path = require("path");

describe("SortableList", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "sortable-list.html"));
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
