// rail-link.test.js
// RailLink component test

const path = require("path");

describe("RailLink", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "rail-link.html"));
    });

    it("should be a native link marking the current page", async function () {
        const link = await $("a.rail-link");
        await expect(link).toHaveAttribute("href", "#roadmaps");
        await expect(link).toHaveAttribute("aria-current", "page");
    });

    it("should be reachable with Tab", async function () {
        await browser.keys("Tab");
        await expect(await $("a.rail-link")).toBeFocused();
    });
});
