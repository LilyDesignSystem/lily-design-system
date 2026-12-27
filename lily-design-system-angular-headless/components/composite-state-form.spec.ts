// PinInputDiv and Editable given name (and form) submit what they show, and a form reset restores it (tasks.md P103-T8).
import { TestBed, type ComponentFixture } from "@angular/core/testing";
import type { Type } from "@angular/core";
import { afterEach, expect, test } from "vitest";

import { Editable } from "./Editable";
import { PinInputDiv } from "./PinInputDiv";

afterEach(() => {
    TestBed.resetTestingModule();
    document.body.innerHTML = "";
});

const owner = () => {
    const form = document.body.appendChild(document.createElement("form"));
    form.id = "owner";
    return form;
};
const sent = (form: HTMLFormElement) => [...new FormData(form).entries()];
const field = () => document.querySelector<HTMLInputElement>(".editable-input");
const button = () => document.querySelector<HTMLButtonElement>(".editable-button")!;
const boxes = () => [...document.querySelectorAll<HTMLInputElement>('input[type="text"]')];

async function mount<T>(component: Type<T>, inputs: object, into: HTMLElement = document.body) {
    const fixture = TestBed.createComponent(component);
    for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
    into.appendChild(fixture.nativeElement);
    await settle(fixture);
    return fixture;
}
async function settle(fixture: ComponentFixture<unknown>) {
    fixture.detectChanges();
    await fixture.whenStable();
}
async function type(fixture: ComponentFixture<unknown>, input: HTMLInputElement, value: string) {
    input.value = value;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await settle(fixture);
}
async function click(fixture: ComponentFixture<unknown>) {
    button().click();
    await settle(fixture);
}
async function press(fixture: ComponentFixture<unknown>, key: string) {
    field()!.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
    await settle(fixture);
}
async function reset(fixture: ComponentFixture<unknown>, form: HTMLFormElement) {
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 0));
    await settle(fixture);
}

test("PinInputDiv submits the whole code under its name, and a reset restores it", async () => {
    const form = owner();
    const fixture = await mount(PinInputDiv, {
        label: "PIN",
        value: "12",
        name: "pin",
        form: "owner",
    });
    expect(sent(form)).toEqual([["pin", "12"]]);
    await type(fixture, boxes()[2], "3");
    expect(sent(form)).toEqual([["pin", "123"]]);
    await reset(fixture, form);
    expect(sent(form)).toEqual([["pin", "12"]]);
    expect(boxes().map((box) => box.value)).toEqual(["1", "2", "", ""]);
});

test("PinInputDiv sends nothing without a name, or when disabled", async () => {
    const form = owner();
    await mount(PinInputDiv, { label: "PIN", value: "12" }, form);
    expect(sent(form)).toEqual([]);
    expect(form.querySelectorAll("input")).toHaveLength(4);
    form.innerHTML = "";
    await mount(PinInputDiv, { label: "PIN", value: "12", name: "pin", disabled: true }, form);
    expect(sent(form)).toEqual([]);
});

test("Editable submits the value it shows, and the draft while editing", async () => {
    const form = owner();
    const fixture = await mount(Editable, {
        label: "Title",
        value: "Old",
        name: "title",
        form: "owner",
    });
    expect(sent(form)).toEqual([["title", "Old"]]);
    await click(fixture);
    await type(fixture, field()!, "Draft");
    expect(sent(form)).toEqual([["title", "Draft"]]);
    await press(fixture, "Escape");
    expect(sent(form)).toEqual([["title", "Old"]]);
});

test.each(["shown", "edited"])("a form reset restores a named Editable while %s", async (mode) => {
    const form = owner();
    const fixture = await mount(Editable, { label: "Title", value: "Old", name: "title" }, form);
    await click(fixture);
    await type(fixture, field()!, "New");
    await press(fixture, "Enter");
    expect(sent(form)).toEqual([["title", "New"]]);
    if (mode === "edited") await click(fixture);
    await reset(fixture, form);
    expect(sent(form)).toEqual([["title", "Old"]]);
    expect(field() ? field()!.value : button().textContent!.trim()).toBe("Old");
});
