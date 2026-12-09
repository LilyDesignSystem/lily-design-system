// quick-exit-link.test.js
// QuickExitLink component test

const path = require("path");

describe("QuickExitLink", function () {
    const page = "file://" + path.resolve(__dirname, "quick-exit-link.html");

    beforeEach(async function () {
        await browser.url(page);
    });

    it("should be one link to the safe page that tells it nothing", async function () {
        const link = await $("a.quick-exit-link");
        await expect(link).toHaveAttribute("href", "https://www.example.org/");
        await expect(link).toHaveAttribute("rel", "nofollow noreferrer");
        await expect(link).toHaveText("Exit this page");
    });

    it("should leave on Shift pressed three times, replacing the history entry", async function () {
        const before = await browser.execute(() => history.length);
        await browser.keys(["Shift"]);
        await browser.keys(["Shift"]);
        await browser.keys(["Shift"]);
        await browser.waitUntil(async () => (await browser.getUrl()) !== page);
        expect(await browser.execute(() => history.length)).toBe(before);
    });
});
