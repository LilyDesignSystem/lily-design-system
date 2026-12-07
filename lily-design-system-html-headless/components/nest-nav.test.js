// nest-nav.test.js
// NestNav component test

const path = require("path");

describe("NestNav", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "nest-nav.html"));
    });

    it("should be a named-by-consumer navigation showing one level", async function () {
        await expect(await $("nav.nest-nav")).toExist();
        await expect(await $('a[href="#two-a"]')).not.toBeDisplayed();
    });

    it("should open a level and come back", async function () {
        const open = await $("button.nest-button");
        await open.click();
        await expect(await $('a[href="#two-a"]')).toBeDisplayed();
        await expect(await $('a[href="#one"]')).not.toBeDisplayed();
        await expect(await $("button.nest-back-button")).toBeFocused();
        await (await $("button.nest-back-button")).click();
        await expect(open).toBeFocused();
        await expect(await $('a[href="#one"]')).toBeDisplayed();
    });
});
