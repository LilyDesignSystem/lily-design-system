// PinInputDiv and Editable given name (and form) submit what they show, and a form reset restores it (tasks.md P103-T8).
import { flush } from "solid-js";
import { cleanup, fireEvent, render } from "./test-utils";
import { afterEach, expect, test } from "vitest";

import Editable from "./Editable";
import PinInputDiv from "./PinInputDiv";

afterEach(() => {
    cleanup();
    document.body.innerHTML = "";
});

const owner = () => {
    const form = document.body.appendChild(document.createElement("form"));
    form.id = "owner";
    return form;
};
const sent = (form: HTMLFormElement) => [...new FormData(form).entries()];
const boxes = () => [...document.querySelectorAll<HTMLInputElement>('input[type="text"]')];
const field = () => document.querySelector<HTMLInputElement>(".editable-input");
const button = () => document.querySelector<HTMLButtonElement>(".editable-button")!;
const mountPin = async (props: object, container?: HTMLElement) =>
    void render(() => <PinInputDiv {...props} />, { container });
const mountEditable = async (props: object, container?: HTMLElement) =>
    void render(() => <Editable {...props} />, { container });
const type = async (input: HTMLInputElement, value: string) =>
    void fireEvent.input(input, { target: { value } });
const click = async (el: HTMLElement) => void fireEvent.click(el);
const press = async (el: HTMLElement, key: string) => void fireEvent.keyDown(el, { key });
const reset = async (form: HTMLFormElement) => {
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 0));
    flush();
};

test("PinInputDiv submits the whole code under its name, and a reset restores it", async () => {
    const form = owner();
    await mountPin({ label: "PIN", value: "12", name: "pin", form: "owner" });
    expect(sent(form)).toEqual([["pin", "12"]]);
    await type(boxes()[2], "3");
    expect(sent(form)).toEqual([["pin", "123"]]);
    await reset(form);
    expect(sent(form)).toEqual([["pin", "12"]]);
    expect(boxes().map((box) => box.value)).toEqual(["1", "2", "", ""]);
});

test("PinInputDiv sends nothing without a name, or when disabled", async () => {
    const form = owner();
    await mountPin({ label: "PIN", value: "12" }, form);
    expect(sent(form)).toEqual([]);
    expect(form.querySelectorAll("input")).toHaveLength(4);
    cleanup();
    form.innerHTML = "";
    await mountPin({ label: "PIN", value: "12", name: "pin", disabled: true }, form);
    expect(sent(form)).toEqual([]);
});

test("Editable submits the value it shows, and the draft while editing", async () => {
    const form = owner();
    await mountEditable({ label: "Title", value: "Old", name: "title", form: "owner" });
    expect(sent(form)).toEqual([["title", "Old"]]);
    await click(button());
    await type(field()!, "Draft");
    expect(sent(form)).toEqual([["title", "Draft"]]);
    await press(field()!, "Escape");
    expect(sent(form)).toEqual([["title", "Old"]]);
});

test.each(["shown", "edited"])("a form reset restores a named Editable while %s", async (mode) => {
    const form = owner();
    await mountEditable({ label: "Title", value: "Old", name: "title" }, form);
    await click(button());
    await type(field()!, "New");
    await press(field()!, "Enter");
    expect(sent(form)).toEqual([["title", "New"]]);
    if (mode === "edited") await click(button());
    await reset(form);
    expect(sent(form)).toEqual([["title", "Old"]]);
    expect(field() ? field()!.value : button().textContent!.trim()).toBe("Old");
});

test("a form reset leaves an untouched named Editable as it was", async () => {
    const form = owner();
    await mountEditable({ label: "Title", value: "Old", name: "title" }, form);
    await reset(form);
    expect(sent(form)).toEqual([["title", "Old"]]);
});
