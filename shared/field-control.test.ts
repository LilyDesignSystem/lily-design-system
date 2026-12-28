// @vitest-environment jsdom
// Field links its description and error to the control it wraps (tasks.md P96-T46).
import { afterEach, expect, test } from "vitest";

import {
    applyFieldLink,
    attachFieldLink,
    findFieldControl,
    linkFieldMarkup,
    newFieldLinkMemory,
    readFieldMarkup,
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

// The markup catalogs (HTML, Alpine, Nunjucks): the field's own markup says what to link.
test("reads a markup field: the label's control, shown descriptions first, then shown errors", () => {
    const root = mount(`<label for="f">Name</label>
        <p class="field-description" id="f-desc">As on the label</p>
        <p class="hint" id="f-hint">Hint</p>
        <p class="field-description">No id, not linked</p>
        <input id="f" />
        <p class="error-message" id="f-error">Enter a name</p>
        <p class="field-error" id="f-old" hidden>Old error</p>`);
    expect(readFieldMarkup(root)).toEqual({
        id: "f",
        describedBy: "f-desc f-hint f-error",
        invalid: true,
    });
});

test("a markup field with nothing to say, or with no control, asks for nothing", () => {
    expect(readFieldMarkup(mount('<label for="f">Name</label><input id="f" />'))).toEqual({
        id: "f",
        describedBy: undefined,
        invalid: false,
    });
    expect(readFieldMarkup(mount("<label>Name</label><input />"))).toBeNull();
    expect(readFieldMarkup(mount('<label for="missing">Name</label>'))).toBeNull();
});

test("a markup field follows its error as it is shown and hidden, keeping the consumer's ids", async () => {
    const root = mount(`<label for="f">Name</label>
        <p class="field-description" id="f-desc">Hint</p>
        <input id="f" aria-describedby="counter" />
        <p class="field-error" id="f-error" hidden>Enter a name</p>`);
    const control = document.getElementById("f")!;
    const stop = linkFieldMarkup(root);
    expect(control.getAttribute("aria-describedby")).toBe("f-desc counter");
    expect(control.hasAttribute("aria-invalid")).toBe(false);

    document.getElementById("f-error")!.hidden = false;
    await tick();
    expect(control.getAttribute("aria-describedby")).toBe("f-desc f-error counter");
    expect(control.getAttribute("aria-invalid")).toBe("true");

    stop();
    document.getElementById("f-error")!.hidden = true;
    await tick();
    expect(control.getAttribute("aria-invalid")).toBe("true");
});

test("a markup field carries data-invalid while an error is shown, as the component catalogs do", async () => {
    const root = mount(`<label for="f">Name</label>
        <input id="f" />
        <p class="field-error" id="f-error" hidden>Enter a name</p>`);
    const stop = linkFieldMarkup(root);
    expect(root.hasAttribute("data-invalid")).toBe(false);

    document.getElementById("f-error")!.hidden = false;
    await tick();
    expect(root.getAttribute("data-invalid")).toBe("");

    document.getElementById("f-error")!.hidden = true;
    await tick();
    expect(root.hasAttribute("data-invalid")).toBe(false);
    stop();
});

test("a markup field keeps the data-invalid its author wrote, and marks an error with no control", async () => {
    const root = mount(`<p class="error-message" id="e" hidden>Choose one</p>`);
    root.setAttribute("data-invalid", "server");
    const stop = linkFieldMarkup(root);
    expect(root.getAttribute("data-invalid")).toBe("server");

    root.removeAttribute("data-invalid");
    document.getElementById("e")!.hidden = false;
    await tick();
    expect(root.getAttribute("data-invalid")).toBe("");

    document.getElementById("e")!.hidden = true;
    await tick();
    expect(root.hasAttribute("data-invalid")).toBe(false);
    stop();
});

test("a markup field whose label names no control links nothing", () => {
    const root = mount('<label for="nothing">Name</label><input id="f" />');
    const stop = linkFieldMarkup(root);
    expect(document.getElementById("f")!.hasAttribute("aria-describedby")).toBe(false);
    stop();
});

test("a hidden group removes its messages until it is revealed again", async () => {
    const root = mount(`<label for="f">Name</label><input id="f" aria-describedby="counter">
        <div hidden><section><p class="hint" id="hint">Hint</p>
        <p class="error-message" id="error">Enter a name</p></section></div>`);
    const input = root.querySelector("input")!;
    const group = root.querySelector("[hidden]") as HTMLElement;
    const stop = linkFieldMarkup(root);
    for (const hidden of [true, false, true]) {
        group.hidden = hidden;
        await tick();
        expect(input.getAttribute("aria-describedby")).toBe(
            hidden ? "counter" : "hint error counter",
        );
        expect(input.getAttribute("aria-invalid")).toBe(hidden ? null : "true");
    }
    stop();
});
