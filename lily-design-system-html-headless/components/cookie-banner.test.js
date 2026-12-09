// cookie-banner.test.js
// CookieBanner component test

const path = require("path");

describe("CookieBanner", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "cookie-banner.html"));
    });

    it("should be a named region with two buttons and the question showing", async function () {
        const region = await $("section.cookie-banner");
        await expect(region).toHaveAttribute("aria-label", "Cookies on Example Service");
        await expect(await $(".cookie-banner-accept")).toBeDisplayed();
        await expect(await $(".cookie-banner-reject")).toBeDisplayed();
        await expect(await $(".cookie-banner-accepted")).not.toBeDisplayed();
    });

    it("should confirm a rejection and focus it, then hide", async function () {
        await (await $(".cookie-banner-reject")).click();
        const rejected = await $(".cookie-banner-rejected");
        await expect(rejected).toBeDisplayed();
        await expect(rejected).toBeFocused();
        await expect(await $(".cookie-banner-question")).not.toBeDisplayed();
        await (await $(".cookie-banner-hide")).click();
        await expect(await $("section.cookie-banner")).not.toBeDisplayed();
    });
});
