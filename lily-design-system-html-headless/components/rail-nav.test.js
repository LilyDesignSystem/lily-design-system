// rail-nav.test.js
// RailNav component test

const path = require("path");

describe("RailNav", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "rail-nav.html"));
    });

    it("should be a named navigation, expanded", async function () {
        const nav = await $("nav.rail-nav");
        await expect(nav).toHaveAttribute("aria-label", "Main");
        await expect(nav).toHaveAttribute("data-state", "expanded");
    });

    it("should fold and expand from the keyboard", async function () {
        const button = await $("button.rail-nav-toggle");
        await button.click();
        await browser.keys("Enter");
        await expect(await $("nav.rail-nav")).toHaveAttribute("data-state", "expanded");
    });

    it("should fold with focus kept on the button", async function () {
        const button = await $("button.rail-nav-toggle");
        await button.click();
        await expect(await $("nav.rail-nav")).toHaveAttribute("data-state", "compact");
        await expect(button).toHaveText("Expand navigation");
        await expect(button).toBeFocused();
    });
});
