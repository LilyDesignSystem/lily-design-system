// badge.test.js
// Badge component test

const path = require("path");

describe("Badge", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "badge.html"));
    });

    it("should render the span element with correct class", async function () {
        const el = await $("span.badge");
        await expect(el).toExist();
        const className = await el.getAttribute("class");
        expect(className).toContain("badge");
    });

    // A static badge is not a live region (tasks.md P85-T5): a list of tags must not be one live region per tag. A
    // badge whose content changes adds role="status"; a labelled static one, role="img".
    it("is a plain span, with no role and no empty aria-label", async function () {
        const el = await $(".badge");
        expect(await el.getAttribute("role")).toBeNull();
        expect(await el.getAttribute("aria-label")).toBeNull();
    });
});
