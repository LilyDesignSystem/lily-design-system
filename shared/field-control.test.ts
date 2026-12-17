// @vitest-environment jsdom
// Field links its description and error to the control it wraps (tasks.md P96-T46).
import { afterEach, expect, test } from "vitest";

import {
    applyFieldLink,
    attachFieldLink,
    findFieldControl,
    newFieldLinkMemory,
} from "./field-control";

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

afterEach(() => {
    document.body.innerHTML = "";
});

function mount(html: string) {
    document.body.innerHTML = `<div id="root">${html}</div><input id="outside" />`;
    return document.getElementById("root")!;
}

test("finds the control by id inside the field only", () => {
    const root = mount('<label for="f">Name</label><input id="f" />');
    expect(findFieldControl(root, "f")).toBe(document.getElementById("f"));
    expect(findFieldControl(root, "outside")).toBeNull();
    expect(findFieldControl(root, "root")).toBeNull();
    expect(findFieldControl(root, "missing")).toBeNull();
});

test("puts the field's ids first and keeps the consumer's own after them", () => {
    const root = mount('<input id="f" aria-describedby="counter f-desc" />');
    const control = findFieldControl(root, "f")!;
    applyFieldLink(
        control,
        { id: "f", describedBy: "f-desc f-error", invalid: true },
        newFieldLinkMemory(),
    );
    expect(control.getAttribute("aria-describedby")).toBe("f-desc f-error counter");
    expect(control.getAttribute("aria-invalid")).toBe("true");
});

test("takes back only its own ids and its own aria-invalid when the error goes", () => {
    const root = mount('<input id="f" aria-describedby="counter" />');
    const control = findFieldControl(root, "f")!;
    const memory = newFieldLinkMemory();
    applyFieldLink(control, { id: "f", describedBy: "f-error", invalid: true }, memory);
    applyFieldLink(control, { id: "f", describedBy: undefined, invalid: false }, memory);
    expect(control.getAttribute("aria-describedby")).toBe("counter");
    expect(control.hasAttribute("aria-invalid")).toBe(false);
    // Nothing left to say: no empty attribute.
    applyFieldLink(control, { id: "f", describedBy: undefined, invalid: false }, memory);
    control.removeAttribute("aria-describedby");
    applyFieldLink(control, { id: "f", describedBy: undefined, invalid: false }, memory);
    expect(control.hasAttribute("aria-describedby")).toBe(false);
});

test("leaves an aria-invalid the consumer set", () => {
    const root = mount('<input id="f" aria-invalid="true" />');
    const control = findFieldControl(root, "f")!;
    const memory = newFieldLinkMemory();
    applyFieldLink(control, { id: "f", describedBy: undefined, invalid: true }, memory);
    expect(memory.invalid).toBe(false);
    applyFieldLink(control, { id: "f", describedBy: undefined, invalid: false }, memory);
    expect(control.getAttribute("aria-invalid")).toBe("true");
});

test("a consumer who cleared the field's aria-invalid is not overruled when the error goes", () => {
    const root = mount('<input id="f" />');
    const control = findFieldControl(root, "f")!;
    const memory = newFieldLinkMemory();
    applyFieldLink(control, { id: "f", describedBy: undefined, invalid: true }, memory);
    control.setAttribute("aria-invalid", "false");
    applyFieldLink(control, { id: "f", describedBy: undefined, invalid: false }, memory);
    expect(control.getAttribute("aria-invalid")).toBe("false");
    expect(memory.invalid).toBe(false);
});

test("attach links at once, relinks a swapped control and an overwritten attribute, and stops when detached", async () => {
    const root = mount('<input id="f" />');
    const detach = attachFieldLink(
        root,
        { id: "f", describedBy: "f-desc", invalid: true },
        newFieldLinkMemory(),
    );
    expect(document.getElementById("f")!.getAttribute("aria-describedby")).toBe("f-desc");

    // The consumer's framework rewrites the attribute: the field's ids come back.
    document.getElementById("f")!.setAttribute("aria-describedby", "hint");
    await tick();
    expect(document.getElementById("f")!.getAttribute("aria-describedby")).toBe("f-desc hint");

    // The control is swapped for another (a select for a combobox).
    root.innerHTML = '<select id="f"></select>';
    await tick();
    const select = root.querySelector("select")!;
    expect(select.getAttribute("aria-describedby")).toBe("f-desc");
    expect(select.getAttribute("aria-invalid")).toBe("true");

    detach();
    root.innerHTML = '<input id="f" />';
    await tick();
    expect(root.querySelector("input")!.hasAttribute("aria-describedby")).toBe(false);
});

test("attach with no control yet does nothing until one appears", async () => {
    const root = mount("<p>Loading</p>");
    const detach = attachFieldLink(
        root,
        { id: "f", describedBy: "f-desc", invalid: false },
        newFieldLinkMemory(),
    );
    root.insertAdjacentHTML("beforeend", '<textarea id="f"></textarea>');
    await tick();
    expect(root.querySelector("textarea")!.getAttribute("aria-describedby")).toBe("f-desc");
    expect(root.querySelector("textarea")!.hasAttribute("aria-invalid")).toBe(false);
    detach();
});
