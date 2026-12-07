// nest-button.test.js
// NestButton component test

const path = require("path");

describe("NestButton", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "nest-button.html"));
    });

    it("should render a button with the base class", async function () {
        await expect(await $("button.nest-button")).toExist();
    });
});
