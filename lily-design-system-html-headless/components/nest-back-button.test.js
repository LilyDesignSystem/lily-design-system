// nest-back-button.test.js
// NestBackButton component test

const path = require("path");

describe("NestBackButton", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "nest-back-button.html"));
    });

    it("should render a button with the base class", async function () {
        await expect(await $("button.nest-back-button")).toExist();
    });
});
