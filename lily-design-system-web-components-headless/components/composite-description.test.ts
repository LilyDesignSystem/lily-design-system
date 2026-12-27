// A description or an error state written on a composite's host goes on the control inside it (tasks.md P96-T30): on the
// host it describes the wrapper, which nothing reads.
import { afterEach, describe, expect, test } from "vitest";

import "../index.js";

/** The control each composite's words belong on. */
const CONTROLS: Record<string, string> = {
    autosuggest: "input",
    cascader: "button",
    combobox: "input",
    editable: "input.editable-input",
    "input-with-mask": "input",
    "mentions-input": "input",
    "multi-select-with-extras": "select",
    "password-input-or-text-input-div": "input",
    "select-with-extras": "select",
    "text-area-input-with-character-counter": "textarea",
    "tree-select": "button",
    "wheel-picker": '[role="listbox"]',
};
const WORDS = 'aria-describedby="hint error" aria-invalid="true" aria-errormessage="error"';

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

function mount(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}
const ids = (el: Element) => (el.getAttribute("aria-describedby") ?? "").split(" ").filter(Boolean);
afterEach(() => (document.body.innerHTML = ""));

describe.each(Object.entries(CONTROLS))("%s", (slug, selector) => {
    test("puts the host's description and error state on its control, and keeps them in step", () => {
        const host = mount(`<lily-${slug} label="Ward" ${WORDS}></lily-${slug}>`);
        const control = host.querySelector(selector)!;
        const own = ids(control).filter((id) => id !== "hint" && id !== "error");
        expect(ids(control)).toEqual([...own, "hint", "error"]);
        expect(control.getAttribute("aria-invalid")).toBe("true");
        expect(control.getAttribute("aria-errormessage")).toBe("error");

        host.setAttribute("aria-describedby", "other");
        host.setAttribute("aria-invalid", "false");
        host.removeAttribute("aria-errormessage");
        expect(ids(control)).toEqual([...own, "other"]);
        expect(control.getAttribute("aria-invalid")).toBe("false");
        expect(control.hasAttribute("aria-errormessage")).toBe(false);

        // Only what the host put there is taken back.
        control.setAttribute("aria-describedby", [...ids(control), "mine"].join(" "));
        host.removeAttribute("aria-describedby");
        host.removeAttribute("aria-invalid");
        expect(ids(control)).toEqual([...own, "mine"]);
        expect(control.hasAttribute("aria-invalid")).toBe(false);
    });

    test("leaves a control's own attributes alone when the host has none", () => {
        const host = mount(`<lily-${slug} label="Ward"></lily-${slug}>`);
        const control = host.querySelector(selector)!;
        const own = ids(control);
        control.setAttribute("aria-invalid", "true");
        control.setAttribute("aria-describedby", [...own, "mine"].join(" "));
        host.setAttribute("label", "Bed");
        expect(ids(control)).toEqual([...own, "mine"]);
        expect(control.getAttribute("aria-invalid")).toBe("true");
    });
});

test("Editable's button is described too, and takes no error state", () => {
    const host = mount(`<lily-editable label="Ward" value="4" ${WORDS}></lily-editable>`);
    const button = host.querySelector("button")!;
    expect(ids(button)).toEqual(["hint", "error"]);
    expect(button.hasAttribute("aria-invalid")).toBe(false);
    expect(button.hasAttribute("aria-errormessage")).toBe(false);
    host.removeAttribute("aria-describedby");
    expect(button.hasAttribute("aria-describedby")).toBe(false);
});

test.each([
    ["editable", 'value="4" editing'],
    ["combobox", 'value="4"'],
    ["autosuggest", ""],
    ["mentions-input", ""],
])("%s keeps what is being typed when an error is shown", (slug, attributes) => {
    const host = mount(`<lily-${slug} label="Ward" ${attributes}></lily-${slug}>`);
    const input = host.querySelector<HTMLInputElement>("input:not([hidden])")!;
    input.value = "half typed";
    host.setAttribute("aria-invalid", "true");
    expect(input.value).toBe("half typed");
    expect(input.getAttribute("aria-invalid")).toBe("true");
});

test("the counter's id stays, ahead of the host's", () => {
    const host = mount(
        '<lily-text-area-input-with-character-counter label="Note" max-length="10" aria-describedby="hint"></lily-text-area-input-with-character-counter>',
    );
    const [counter, hint] = ids(host.querySelector("textarea")!);
    expect(host.querySelector(`[id="${counter}"] [role="status"]`)).not.toBeNull();
    expect(hint).toBe("hint");
});

test("Combobox's own described-by and invalid combine with the standard attributes", () => {
    const host = mount(
        '<lily-combobox label="Person" described-by="person-error" aria-describedby="hint" invalid></lily-combobox>',
    );
    const input = host.querySelector("input")!;
    expect(ids(input)).toEqual(["person-error", "hint"]);
    expect(input.getAttribute("aria-invalid")).toBe("true");
    host.removeAttribute("described-by");
    host.removeAttribute("invalid");
    expect(ids(input)).toEqual(["hint"]);
    expect(input.hasAttribute("aria-invalid")).toBe(false);
});

test("a lily-field's words and the host's are both linked", async () => {
    mount(
        '<lily-field label="Ward" description="Where" error="Choose one"><lily-autosuggest aria-describedby="extra"></lily-autosuggest></lily-field>',
    );
    await settle();
    const host = document.querySelector("lily-autosuggest")!;
    const input = host.querySelector("input")!;
    expect(ids(input)).toContain("extra");
    expect(ids(input)).toHaveLength(3);
    host.setAttribute("aria-describedby", "changed");
    await settle();
    expect(ids(input)).toContain("changed");
    expect(ids(input)).not.toContain("extra");
    expect(ids(input)).toHaveLength(3);
    expect(input.getAttribute("aria-invalid")).toBe("true");
});
