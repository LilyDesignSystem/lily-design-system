// drill-nav.test.js
// DrillNav component test

const path = require("path");

describe("DrillNav", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "drill-nav.html"));
    });

    it("should be a named-by-consumer navigation showing one level", async function () {
        await expect(await $("nav.drill-nav")).toExist();
        await expect(await $('a[href="#two-a"]')).not.toBeDisplayed();
    });

    it("should open a level and come back", async function () {
        const open = await $("button.drill-button");
        await open.click();
        await expect(await $('a[href="#two-a"]')).toBeDisplayed();
        await expect(await $('a[href="#one"]')).not.toBeDisplayed();
        await expect(await $("button.drill-back-button")).toBeFocused();
        await (await $("button.drill-back-button")).click();
        await expect(open).toBeFocused();
        await expect(await $('a[href="#one"]')).toBeDisplayed();
    });
});
