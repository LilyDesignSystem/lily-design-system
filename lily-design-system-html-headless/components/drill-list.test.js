// drill-list.test.js
// DrillList component test

const path = require("path");

describe("DrillList", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "drill-list.html"));
    });

    it("should render a ol with the base class", async function () {
        await expect(await $("ol.drill-list")).toExist();
    });
});
