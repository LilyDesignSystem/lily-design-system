// sortable-list-item.test.js

const path = require("path");

describe("SortableListItem", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "sortable-list-item.html"));
    });

    it("should render an item with two named move buttons", async function () {
        await expect(await $('button[aria-label="Move Milk up"]')).toBeDisplayed();
        await expect(await $('button[aria-label="Move Milk down"]')).toBeDisplayed();
    });
});
