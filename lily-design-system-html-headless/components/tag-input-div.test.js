// tag-input-div.test.js
// TagInputDiv component test

const path = require("path");

describe("TagInputDiv", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "tag-input-div.html"));
    });

    it("protects a composing or locked draft and lets a listener start the next tag", async function () {
        const result = await browser.execute(() => {
            const input = document.querySelector(".tag-input-div-field");
            const added = [];
            document.addEventListener("tag-input-div-add", (event) => {
                added.push(event.detail.value);
                input.value = "next";
            });
            const enter = (keyCode = 13) =>
                input.dispatchEvent(
                    new KeyboardEvent("keydown", {
                        key: "Enter",
                        keyCode,
                        bubbles: true,
                        cancelable: true,
                    }),
                );
            input.value = "draft";
            enter(229);
            input.readOnly = true;
            enter();
            input.readOnly = false;
            input.addEventListener("keydown", (event) => event.preventDefault(), {
                once: true,
                capture: true,
            });
            enter();
            const before = added.length;
            enter();
            return [before, added, input.value];
        });
        expect(result).toEqual([0, ["draft"], "next"]);
    });

    it("should render the div element with correct class and role", async function () {
        const el = await $("div.tag-input-div");
        await expect(el).toExist();
        expect(await el.getAttribute("role")).toBe("group");
    });

    it("should name the group and the field", async function () {
        expect(await (await $("div.tag-input-div")).getAttribute("aria-label")).toBe("Tags");
        expect(await (await $("input.tag-input-div-field")).getAttribute("aria-label")).toBe(
            "Tags",
        );
    });

    it("should add on Enter and clear the field", async function () {
        await browser.execute(function () {
            window.added = [];
            document.addEventListener("tag-input-div-add", function (event) {
                window.added.push(event.detail.value);
            });
        });
        const field = await $("input.tag-input-div-field");
        await field.setValue("  one  ");
        await browser.keys("Enter");
        expect(await browser.execute(() => window.added)).toEqual(["one"]);
        expect(await field.getValue()).toBe("");
    });

    it("should add nothing on Enter with blank text", async function () {
        await browser.execute(function () {
            window.added = [];
            document.addEventListener("tag-input-div-add", function (event) {
                window.added.push(event.detail.value);
            });
        });
        const field = await $("input.tag-input-div-field");
        await field.setValue("   ");
        await browser.keys("Enter");
        expect(await browser.execute(() => window.added)).toEqual([]);
    });

    // P96-T16: a controlled tag input whose draft survives a rejection.
    it("keeps the text when a tag-input-div-add listener rejects it", async function () {
        await browser.execute(function () {
            window.added = [];
            document.addEventListener("tag-input-div-add", function (event) {
                window.added.push(event.detail.value);
                event.preventDefault();
            });
        });
        const field = await $("input.tag-input-div-field");
        await field.setValue("too long");
        await browser.keys("Enter");
        expect(await browser.execute(() => window.added)).toEqual(["too long"]);
        expect(await field.getValue()).toBe("too long");
    });
});
