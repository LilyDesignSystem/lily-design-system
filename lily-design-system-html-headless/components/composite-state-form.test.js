// composite-state-form.test.js
// P103-T8: a form takes what a PinInputDiv or an Editable shows, and a reset restores it, in a real browser.

const path = require("path");
const fs = require("fs");
const os = require("os");

/** Load a component file, changed by `edit`, inside <form id="test-form">, or beside it. */
async function load(file, edit, beside) {
    const html = edit(fs.readFileSync(path.resolve(__dirname, file), "utf8"));
    const page = path.join(os.tmpdir(), "lily-composite-" + (beside ? "beside-" : "") + file);
    const form = beside
        ? '<form id="test-form"></form>' + html
        : '<form id="test-form">' + html + "</form>";
    fs.writeFileSync(page, '<!doctype html><meta charset="utf-8">' + form);
    await browser.url("file://" + page);
}
const sent = () =>
    browser.execute(() => Array.from(new FormData(document.getElementById("test-form")).entries()));
async function reset() {
    await browser.execute(() => document.getElementById("test-form").reset());
    await browser.pause(50); // the components restore one tick after the reset
}
const withCode = (attributes) => (html) =>
    html.replace(/(\n<\/div>)/, '\n  <input type="hidden" name="pin" ' + attributes + ">$1");

for (const beside of [false, true]) {
    describe("pin-input-div in a form" + (beside ? " named by form=" : ""), function () {
        it("sends the whole code from your hidden field, and a reset restores it", async function () {
            await load("pin-input-div.html", withCode(beside ? 'form="test-form"' : ""), beside);
            const boxes = await $$(".pin-input-div input:not([type=hidden])");
            expect(boxes.length).toBe(4);
            await boxes[0].click();
            await browser.keys("12");
            expect(await sent()).toEqual([["pin", "12"]]);
            await reset();
            expect(await sent()).toEqual([["pin", ""]]);
            expect(await boxes[0].getValue()).toBe("");
        });
    });
}

describe("editable in a form", function () {
    const named = (html) =>
        html.replace('class="editable-input"', 'class="editable-input" name="title"');
    const open = () => $(".editable-button").click();
    const type = async (text, key) => {
        await open();
        await $(".editable-input").setValue(text);
        await browser.keys([key]);
    };

    it("sends the value it shows, not a cancelled draft, and restores it on reset", async function () {
        await load("editable.html", named);
        expect(await sent()).toEqual([["title", "Draft title"]]);
        await type("Draft", "Escape");
        expect(await sent()).toEqual([["title", "Draft title"]]);
        await type("New", "Enter");
        expect(await sent()).toEqual([["title", "New"]]);
        await reset();
        expect(await sent()).toEqual([["title", "Draft title"]]);
        expect(await $(".editable-button").getText()).toBe("Draft title");
    });
});
