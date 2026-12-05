// drill-button.test.js
// DrillButton component test

const path = require("path");

describe("DrillButton", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "drill-button.html"));
    });

    it("should render a button with the base class", async function () {
        await expect(await $("button.drill-button")).toExist();
    });
});
