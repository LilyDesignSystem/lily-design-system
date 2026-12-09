// lightbox-dialog.test.js
// LightboxDialog component test

const path = require("path");

describe("LightboxDialog", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "lightbox-dialog.html"));
    });

    it("should open from the thumbnail and close with the close button", async function () {
        await (await $("button[command=show-modal]")).click();
        const dialog = await $("dialog.lightbox-dialog");
        await expect(dialog).toBeDisplayed();
        await expect(await $(".lightbox-dialog-close")).toBeFocused();
        await (await $(".lightbox-dialog-close")).click();
        await expect(dialog).not.toBeDisplayed();
    });

    it("should close on Escape and step with the arrows", async function () {
        await (await $("button[command=show-modal]")).click();
        await browser.execute(() => {
            window.steps = [];
            const dialog = document.querySelector("dialog.lightbox-dialog");
            dialog.addEventListener("next", () => window.steps.push("next"));
            dialog.addEventListener("previous", () => window.steps.push("previous"));
        });
        await browser.keys("ArrowRight");
        await browser.keys("ArrowLeft");
        await expect(await browser.execute(() => window.steps)).toEqual(["next", "previous"]);
        await browser.keys("Escape");
        await expect(await $("dialog.lightbox-dialog")).not.toBeDisplayed();
    });
});
