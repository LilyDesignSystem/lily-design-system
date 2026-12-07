// nest-list.test.js
// NestList component test

const path = require("path");

describe("NestList", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "nest-list.html"));
    });

    it("should render a ol with the base class", async function () {
        await expect(await $("ol.nest-list")).toExist();
    });
});
