// drill-back-button.test.js
// DrillBackButton component test

const path = require("path");

describe("DrillBackButton", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "drill-back-button.html"));
    });

    it("should render a button with the base class", async function () {
        await expect(await $("button.drill-back-button")).toExist();
    });
});
