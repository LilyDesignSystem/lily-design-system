// drill-list-item.test.js
// DrillListItem component test

const path = require("path");

describe("DrillListItem", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "drill-list-item.html"));
    });

    it("should render a li with the base class", async function () {
        await expect(await $("li.drill-list-item")).toExist();
    });
});
