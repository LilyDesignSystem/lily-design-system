// A confirmation opened from a form, both closed in one update (tasks.md P85-T34): the confirmation's opener closed with the
// form, so focus goes where the form gives it back, and never falls to the page (WCAG 2.4.3). Whichever comes first.
import { afterEach, beforeEach, expect, test } from "vitest";
import { AlertDialog } from "./alert-dialog.js";
import { Dialog } from "./dialog.js";

if (!customElements.get("lily-dialog")) customElements.define("lily-dialog", Dialog);
if (!customElements.get("lily-alert-dialog"))
    customElements.define("lily-alert-dialog", AlertDialog);

let edit: HTMLButtonElement;
beforeEach(() => {
    edit = document.body.appendChild(document.createElement("button"));
    edit.focus();
});
afterEach(() => {
    document.body.innerHTML = "";
});

function add(tag: string, name: string, inside: string): HTMLElement {
    const host = document.createElement(tag);
    host.setAttribute(name, "Edit");
    host.innerHTML = inside;
    document.body.append(host);
    return host;
}

test.each([true, false])(
    '"Discard changes" closes a confirmation and the form beneath it: focus goes to what opened the form (form first: %s)',
    (formFirst) => {
        const form = add("lily-dialog", "label", '<input aria-label="Name">');
        const question = add("lily-alert-dialog", "title", "<button>Discard changes</button>");
        form.setAttribute("open", "");
        form.querySelector("input")!.focus();
        question.setAttribute("open", "");
        question.querySelector("button")!.focus();
        for (const host of formFirst ? [form, question] : [question, form])
            host.removeAttribute("open");
        expect(document.activeElement).toBe(edit);
    },
);
