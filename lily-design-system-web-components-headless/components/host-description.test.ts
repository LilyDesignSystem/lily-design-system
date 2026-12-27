// A description or an error state set on the host after it is first shown, as validation does, reaches the control, and a
// component with a description of its own reads the host's beside it (tasks.md P96-T30).
import { afterEach, describe, expect, test } from "vitest";

import "../index.js";

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
function mount(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}
const ids = (el: Element) => (el.getAttribute("aria-describedby") ?? "").split(" ").filter(Boolean);
afterEach(() => (document.body.innerHTML = ""));

describe.each([
    ["text-input", "input"],
    ["text-area-input", "textarea"],
    ["select", "select"],
    ["button", "button"],
    ["fieldset", "fieldset"],
])("%s", (slug, selector) => {
    test("follows the host's description and error state", async () => {
        const host = mount(`<lily-${slug} label="Ward" aria-describedby="hint"></lily-${slug}>`);
        const control = host.querySelector(selector)!;
        expect(ids(control)).toEqual(["hint"]);

        host.setAttribute("aria-invalid", "true");
        host.setAttribute("aria-errormessage", "error");
        host.setAttribute("aria-describedby", "hint error");
        await settle();
        expect(ids(control)).toEqual(["hint", "error"]);
        expect(control.getAttribute("aria-invalid")).toBe("true");
        expect(control.getAttribute("aria-errormessage")).toBe("error");

        host.removeAttribute("aria-invalid");
        host.removeAttribute("aria-errormessage");
        host.removeAttribute("aria-describedby");
        await settle();
        expect(control.hasAttribute("aria-describedby")).toBe(false);
        expect(control.hasAttribute("aria-invalid")).toBe(false);
        expect(control.hasAttribute("aria-errormessage")).toBe(false);
    });
});

test("a lily-field's words stay when the host's change", async () => {
    mount(
        '<lily-field label="Ward" description="Where"><lily-text-input></lily-text-input></lily-field>',
    );
    await settle();
    const host = document.querySelector("lily-text-input")!;
    const input = host.querySelector("input")!;
    const [field] = ids(input);
    host.setAttribute("aria-describedby", "extra");
    await settle();
    expect(ids(input).sort()).toEqual(["extra", field].sort());
    host.removeAttribute("aria-describedby");
    await settle();
    expect(ids(input)).toEqual([field]);
});

test("DateField reads its own words, then the host's", async () => {
    const host = mount(
        '<lily-date-field label="Born" year-label="Year" month-label="Month" day-label="Day" description="As on the card" aria-describedby="extra"></lily-date-field>',
    );
    const fieldset = host.querySelector("fieldset")!;
    const own = () => ids(fieldset).filter((id) => id !== "extra" && id !== "other");
    expect(ids(fieldset)).toEqual([...own(), "extra"]);
    expect(own()).toHaveLength(1);
    host.setAttribute("error", "Enter a date");
    expect(ids(fieldset)).toEqual([...own(), "extra"]);
    expect(own()).toHaveLength(2);
    host.setAttribute("aria-describedby", "other");
    await settle();
    expect(ids(fieldset)).toEqual([...own(), "other"]);
    host.removeAttribute("aria-describedby");
    await settle();
    expect(ids(fieldset)).toEqual(own());
});

test.each([
    ["signature-pad", '[class="signature-pad"]', 'label="Sign" attestation="I agree"'],
    ["alert-dialog", "dialog", 'title="Delete" description="It cannot be undone"'],
])("%s reads its own words, then the host's", async (slug, selector, attributes) => {
    const host = mount(`<lily-${slug} ${attributes} aria-describedby="extra"></lily-${slug}>`);
    const root = host.querySelector(selector)!;
    const [own] = ids(root);
    expect(ids(root)).toEqual([own, "extra"]);
    expect(own).not.toBe("extra");
    host.setAttribute("aria-describedby", "other");
    await settle();
    expect(ids(root)).toEqual([own, "other"]);
    host.removeAttribute("aria-describedby");
    await settle();
    expect(ids(root)).toEqual([own]);
});
