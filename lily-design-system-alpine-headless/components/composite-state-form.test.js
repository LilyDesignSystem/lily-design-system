// composite-state-form.test.js (vitest + jsdom + Alpine)
// A form takes what a PinInputDiv or an Editable shows, and a reset restores it (tasks.md P103-T8).
import { describe, it, expect } from "vitest";
import { mount, snippet, tick } from "../test/mount.js";

const sent = () => [...new FormData(document.querySelector("form")).entries()];
const settle = async () => {
    await tick();
    await tick();
};
const reset = async () => {
    document.querySelector("form").reset();
    await settle();
};
const type = async (field, text) => {
    field.value = text;
    field.dispatchEvent(new Event("input", { bubbles: true }));
    await settle();
};
const press = async (target, key) => {
    target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
    await settle();
};
const boxes = () => [...document.querySelectorAll(".pin-input-div input:not([type=hidden])")];

const pin = (attributes = "") =>
    `<form id="owner"></form>` +
    snippet("pin-input-div")
        .replace('x-bind="digit(0)"', 'value="1" x-bind="digit(0)"')
        .replace('x-bind="digit(1)"', 'value="2" x-bind="digit(1)"')
        .replace(/<\/div>\s*$/, `<input type="hidden" name="pin" ${attributes} /></div>`);

const editable = () =>
    `<form>` +
    snippet("editable")
        .replace("'', false, ''", "'Old', false, 'Title'")
        .replace('class="editable-input"', 'class="editable-input" name="title"') +
    `</form>`;

describe("PinInputDiv in a form", () => {
    it("keeps a consumer's hidden field out of the boxes and fills it with the code", async () => {
        await mount("pin-input-div", pin('form="owner"'));
        expect(boxes()).toHaveLength(4);
        expect(sent()).toEqual([["pin", "12"]]);
        await type(boxes()[2], "3");
        expect(sent()).toEqual([["pin", "123"]]);
        await reset();
        expect(sent()).toEqual([["pin", "12"]]);
        expect(boxes().map((box) => box.value)).toEqual(["1", "2", "", ""]);
    });
});

describe("Editable in a form", () => {
    const field = () => document.querySelector(".editable-input");
    const button = () => document.querySelector(".editable-button");

    it("sends the value it shows, not a cancelled draft, and restores it on reset", async () => {
        await mount("editable", editable());
        expect(sent()).toEqual([["title", "Old"]]);
        button().click();
        await settle();
        await type(field(), "Draft");
        expect(sent()).toEqual([["title", "Draft"]]);
        await press(field(), "Escape");
        expect(sent()).toEqual([["title", "Old"]]);
        button().click();
        await settle();
        await type(field(), "New");
        await press(field(), "Enter");
        expect(sent()).toEqual([["title", "New"]]);
        await reset();
        expect(sent()).toEqual([["title", "Old"]]);
        expect(button().textContent).toBe("Old");
    });
});
