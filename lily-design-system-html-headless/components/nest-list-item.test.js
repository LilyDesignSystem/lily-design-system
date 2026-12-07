// nest-list-item.test.js
// NestListItem component test

const path = require("path");

describe("NestListItem", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "nest-list-item.html"));
    });

    it("should render a li with the base class", async function () {
        await expect(await $("li.nest-list-item")).toExist();
    });
});
