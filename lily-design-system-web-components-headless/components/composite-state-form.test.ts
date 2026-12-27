// PinInputDiv and Editable given name (and form) submit what they show, and a form reset restores it (tasks.md P103-T8).
import { afterEach, describe, expect, test } from "vitest";

import { Editable } from "./editable.js";
import { PinInputDiv } from "./pin-input-div.js";

if (!customElements.get("lily-pin-input-div")) {
    customElements.define("lily-pin-input-div", PinInputDiv);
}
if (!customElements.get("lily-editable")) {
    customElements.define("lily-editable", Editable);
}

afterEach(() => {
    document.body.innerHTML = "";
});

const owner = (inside = "") => {
    document.body.innerHTML = `<form id="owner">${inside}</form>`;
    return document.querySelector("form")!;
};
const outside = (html: string) => {
    const form = owner();
    document.body.insertAdjacentHTML("beforeend", html);
    return form;
};
const sent = (form: HTMLFormElement) => [...new FormData(form).entries()];
const reset = async (form: HTMLFormElement) => {
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 0));
};
const boxes = () => [...document.querySelectorAll<HTMLInputElement>('input[type="text"]')];
const type = (input: HTMLInputElement, value: string) => {
    input.value = value;
    input.dispatchEvent(new Event("input", { bubbles: true }));
};
const field = () => document.querySelector<HTMLInputElement>(".editable-input")!;
const button = () => document.querySelector<HTMLButtonElement>(".editable-button")!;
const press = (key: string) =>
    field().dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));

describe("composite inputs in a form", () => {
    test("PinInputDiv submits the whole code under its name, and a reset restores it", async () => {
        const form = outside(
            '<lily-pin-input-div label="PIN" value="12" name="pin" form="owner"></lily-pin-input-div>',
        );
        expect(sent(form)).toEqual([["pin", "12"]]);
        type(boxes()[2], "3");
        expect(sent(form)).toEqual([["pin", "123"]]);
        await reset(form);
        expect(sent(form)).toEqual([["pin", "12"]]);
        expect(boxes().map((box) => box.value)).toEqual(["1", "2", "", ""]);
    });

    test("PinInputDiv sends nothing without a name, or when disabled", () => {
        const form = owner('<lily-pin-input-div label="PIN" value="12"></lily-pin-input-div>');
        expect(sent(form)).toEqual([]);
        expect(form.querySelectorAll("input")).toHaveLength(4);
        const host = form.firstElementChild!;
        host.setAttribute("name", "pin");
        expect(sent(form)).toEqual([["pin", "12"]]);
        host.setAttribute("disabled", "");
        expect(sent(form)).toEqual([]);
    });

    test("PinInputDiv drops a cleared digit from the code", () => {
        const form = owner(
            '<lily-pin-input-div label="PIN" value="12" name="pin"></lily-pin-input-div>',
        );
        type(boxes()[1], "");
        expect(sent(form)).toEqual([["pin", "1"]]);
    });

    test.each([
        ["lily-pin-input-div", "pin", '<lily-pin-input-div label="PIN" value="12" name="pin">'],
        ["lily-editable", "title", '<lily-editable label="Title" value="12" name="title">'],
    ])("%s moved into another form follows that form", async (tag, name, open) => {
        owner(`${open}</${tag}>`);
        const other = document.body.appendChild(document.createElement("form"));
        other.append(document.querySelector(tag)!);
        expect(sent(other)).toEqual([[name, "12"]]);
        if (tag === "lily-editable") {
            button().click();
            type(field(), "34");
            press("Enter");
        } else type(boxes()[2], "3");
        await reset(other);
        expect(sent(other)).toEqual([[name, "12"]]);
    });

    test("Editable submits the value it shows, and the draft while editing", () => {
        const form = outside(
            '<lily-editable label="Title" value="Old" name="title" form="owner"></lily-editable>',
        );
        expect(sent(form)).toEqual([["title", "Old"]]);
        button().click();
        type(field(), "Draft");
        expect(sent(form)).toEqual([["title", "Draft"]]);
        press("Escape");
        expect(sent(form)).toEqual([["title", "Old"]]);
        document.querySelector("lily-editable")!.setAttribute("disabled", "");
        expect(sent(form)).toEqual([]);
    });

    test.each(["shown", "edited"])(
        "a form reset restores a named Editable while %s",
        async (mode) => {
            const form = owner(
                '<lily-editable label="Title" value="Old" name="title"></lily-editable>',
            );
            button().click();
            type(field(), "New");
            press("Enter");
            expect(sent(form)).toEqual([["title", "New"]]);
            if (mode === "edited") button().click();
            await reset(form);
            expect(sent(form)).toEqual([["title", "Old"]]);
            expect(field().value).toBe("Old");
            expect(button().textContent).toBe("Old");
        },
    );
});
