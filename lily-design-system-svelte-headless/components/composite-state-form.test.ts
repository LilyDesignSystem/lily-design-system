// PinInputDiv and Editable given name (and form) submit what they show, and a form reset restores it (tasks.md P103-T8).
import { render, cleanup, fireEvent } from "@testing-library/svelte";
import { tick } from "svelte";
import { afterEach, expect, test } from "vitest";

import Editable from "./Editable/Editable.svelte";
import PinInputDiv from "./PinInputDiv/PinInputDiv.svelte";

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
const settle = async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
    await tick();
};
const boxes = () => [...document.querySelectorAll<HTMLInputElement>('input[type="text"]')];
const press = (key: string) =>
    fireEvent.keyDown(document.querySelector(".editable-input")!, { key });

test("PinInputDiv submits the whole code under its name, and a reset restores it", async () => {
    const form = owner();
    render(PinInputDiv, { props: { label: "PIN", value: "12", name: "pin", form: "owner" } });
    expect(sent(form)).toEqual([["pin", "12"]]);
    await fireEvent.input(boxes()[2], { target: { value: "3" } });
    expect(sent(form)).toEqual([["pin", "123"]]);
    form.reset();
    await settle();
    expect(sent(form)).toEqual([["pin", "12"]]);
    expect(boxes().map((box) => box.value)).toEqual(["1", "2", "", ""]);
});

test("PinInputDiv sends nothing without a name, or when disabled", () => {
    const form = owner();
    const view = render(PinInputDiv, { target: form, props: { label: "PIN", value: "12" } });
    expect(sent(form)).toEqual([]);
    expect(document.querySelectorAll("input")).toHaveLength(4);
    view.unmount();
    render(PinInputDiv, {
        target: form,
        props: { label: "PIN", value: "12", name: "pin", disabled: true },
    });
    expect(sent(form)).toEqual([]);
});

test("Editable submits the value it shows, and the draft while editing", async () => {
    const form = owner();
    render(Editable, { props: { label: "Title", value: "Old", name: "title", form: "owner" } });
    expect(sent(form)).toEqual([["title", "Old"]]);
    await fireEvent.click(document.querySelector("button")!);
    await fireEvent.input(document.querySelector(".editable-input")!, {
        target: { value: "Draft" },
    });
    expect(sent(form)).toEqual([["title", "Draft"]]);
    await press("Escape");
    expect(sent(form)).toEqual([["title", "Old"]]);
});

test.each(["shown", "edited"])("a form reset restores a named Editable while %s", async (mode) => {
    const form = owner();
    render(Editable, { target: form, props: { label: "Title", value: "Old", name: "title" } });
    await fireEvent.click(document.querySelector("button")!);
    await fireEvent.input(document.querySelector(".editable-input")!, {
        target: { value: "New" },
    });
    await press("Enter");
    expect(sent(form)).toEqual([["title", "New"]]);
    if (mode === "edited") await fireEvent.click(document.querySelector("button")!);
    form.reset();
    await settle();
    expect(sent(form)).toEqual([["title", "Old"]]);
    const field = document.querySelector<HTMLInputElement>(".editable-input");
    expect(field ? field.value : document.querySelector("button")!.textContent!.trim()).toBe("Old");
});
