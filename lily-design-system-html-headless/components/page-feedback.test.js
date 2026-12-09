// page-feedback.test.js
// PageFeedback component test

const path = require("path");

describe("PageFeedback", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "page-feedback.html"));
    });

    it("should thank the reader for a yes and focus the response", async function () {
        await (await $(".page-feedback-yes")).click();
        const response = await $(".page-feedback-yes-response");
        await expect(response).toBeDisplayed();
        await expect(response).toBeFocused();
        await expect(await $(".page-feedback-question")).not.toBeDisplayed();
    });
});
