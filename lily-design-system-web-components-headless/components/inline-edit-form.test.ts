import { afterEach, describe, expect, test } from "vitest";

import { InlineEditForm } from "./inline-edit-form.js";

if (!customElements.get("lily-inline-edit-form")) {
    customElements.define("lily-inline-edit-form", InlineEditForm);
}

afterEach(() => {
    document.body.innerHTML = "";
});

function render(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}

describe("InlineEditForm", () => {
    test("renders a native form with the base class", () => {
        const host = render('<lily-inline-edit-form label="Edit profile"></lily-inline-edit-form>');

        expect(host.querySelector("form")!.classList.contains("inline-edit-form")).toBe(true);
    });

    test("uses label as the accessible name", () => {
        const host = render('<lily-inline-edit-form label="Edit profile"></lily-inline-edit-form>');

        expect(host.querySelector("form")!.getAttribute("aria-label")).toBe("Edit profile");
    });

    test("the form is hidden when editing is absent", () => {
        const host = render('<lily-inline-edit-form label="Edit profile"></lily-inline-edit-form>');

        expect((host.querySelector("form") as HTMLFormElement).hidden).toBe(true);
    });

    test("the form is visible when editing is present", () => {
        const host = render(
            '<lily-inline-edit-form label="Edit profile" editing></lily-inline-edit-form>',
        );

        expect((host.querySelector("form") as HTMLFormElement).hidden).toBe(false);
    });

    test("moves form content into the form", () => {
        const host = render(
            '<lily-inline-edit-form label="Edit profile" editing><input name="name"></lily-inline-edit-form>',
        );

        expect(host.querySelector("form input[name=name]")).toBeTruthy();
    });

    test("submitting prevents default and reverts editing", () => {
        const host = render(
            '<lily-inline-edit-form label="Edit profile" editing></lily-inline-edit-form>',
        );
        const form = host.querySelector("form") as HTMLFormElement;

        const event = new Event("submit", { bubbles: true, cancelable: true });
        form.dispatchEvent(event);

        expect(event.defaultPrevented).toBe(true);
        expect(host.hasAttribute("editing")).toBe(false);
        expect(form.hidden).toBe(true);
    });

    test("Escape reverts editing and fires lily-cancel", () => {
        const host = render(
            '<lily-inline-edit-form label="Edit profile" editing></lily-inline-edit-form>',
        );
        const form = host.querySelector("form") as HTMLFormElement;

        let cancelled = false;
        host.addEventListener("lily-cancel", () => {
            cancelled = true;
        });
        form.dispatchEvent(
            new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
        );

        expect(cancelled).toBe(true);
        expect(host.hasAttribute("editing")).toBe(false);
        expect(form.hidden).toBe(true);
    });

    // P84-T4: an Escape a nested widget already handled (a combobox closing its list) is not a cancel.
    test("an Escape a nested widget handled does not cancel", () => {
        const host = render(
            '<lily-inline-edit-form label="Edit profile" editing></lily-inline-edit-form>',
        );
        const form = host.querySelector("form") as HTMLFormElement;
        let cancelled = false;
        host.addEventListener("lily-cancel", () => {
            cancelled = true;
        });
        const nested = document.createElement("input");
        form.append(nested);
        nested.addEventListener("keydown", (event) => event.preventDefault());
        nested.dispatchEvent(
            new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
        );
        expect(cancelled).toBe(false);
        expect(form.hidden).toBe(false);
    });

    // P96-T16: inline creation keeps the form open after a submit, so the caller can start a fresh draft in the same
    // field, or keep a rejected value as typed.
    test('close-on-submit="false" keeps the form open after a submit', () => {
        const host = render(
            '<lily-inline-edit-form label="Add" editing close-on-submit="false"></lily-inline-edit-form>',
        );
        const form = host.querySelector("form") as HTMLFormElement;
        const event = new Event("submit", { bubbles: true, cancelable: true });
        form.dispatchEvent(event);

        expect(event.defaultPrevented).toBe(true);
        expect(host.hasAttribute("editing")).toBe(true);
        expect(form.hidden).toBe(false);
        expect(form.hasAttribute("close-on-submit")).toBe(false);
    });
});
