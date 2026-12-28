// field.test.js
// Field component test

const path = require("path");

describe("Field", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "field.html"));
    });

    it("should render the div element with correct class", async function () {
        const el = await $("div.field");
        await expect(el).toExist();
        const className = await el.getAttribute("class");
        expect(className).toContain("field");
    });

    it("should not name the generic div", async function () {
        const el = await $("div.field");
        expect(await el.getAttribute("aria-label")).toBeNull();
    });
});

// The script links the field's words to its control (tasks.md P96-T46).
describe("Field links its words to the control", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "field.html"));
        await browser.execute(() => {
            const code = Array.from(document.querySelectorAll("script"), (s) => s.textContent).join(
                "\n",
            );
            document.body.innerHTML =
                '<div class="field"><label for="name">Full name</label><p class="field-description" id="name-desc">As on your passport</p><input id="name" type="text" aria-describedby="name-counter"><div id="messages" hidden><p class="field-error" id="name-error">Enter your full name</p></div></div><p id="name-counter">0 of 70</p>';
            new Function(code)();
        });
    });

    it("puts the description first, keeps the consumer's id, and follows the error", async function () {
        const input = await $("#name");
        expect(await input.getAttribute("aria-describedby")).toBe("name-desc name-counter");
        expect(await input.getAttribute("aria-invalid")).toBeNull();
        expect(await (await $(".field")).getAttribute("data-invalid")).toBeNull();
        await browser.execute(() => (document.getElementById("messages").hidden = false));
        await browser.pause(20);
        expect(await (await $(".field")).getAttribute("data-invalid")).toBe("");
        expect(await input.getAttribute("aria-describedby")).toBe(
            "name-desc name-error name-counter",
        );
        expect(await input.getAttribute("aria-invalid")).toBe("true");
    });
});
