// The record editor under every reference theme (tasks.md P87-T15; the Roadmaps DHCW tracker, "Record Editor fields").
// The markup is what @lilydesignsystem/svelte-record-editor renders: RecordEditor's form and fields, in RecordEditorDialog,
// centred or docked to the side. The class hooks are the contract the themes style.
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";

const themes = import.meta.glob("../../themes/*.css", {
    query: "?raw",
    import: "default",
    eager: true,
}) as Record<string, string>;
const names = Object.keys(themes).sort();

let style: HTMLStyleElement | undefined;
afterEach(async () => {
    style?.remove();
    document.body.innerHTML = "";
    await page.viewport(414, 896);
});

function editor(placement: "center" | "side"): HTMLDialogElement {
    document.body.innerHTML = `
        <dialog class="record-editor-dialog" data-placement="${placement}" aria-labelledby="h">
            <div class="record-editor-dialog-header">
                <h2 class="record-editor-dialog-heading" id="h">Golygu'r eitem ar y map trywydd</h2>
                <button class="record-editor-dialog-close" type="button" aria-label="Cau">x</button>
            </div>
            <div class="record-editor-dialog-body">
                <form class="record-editor" aria-label="Eitem" novalidate>
                    <div class="record-editor-fields">
                        <div class="record-editor-field" data-key="name" data-kind="text">
                            <label class="record-editor-label" for="name">Enw byr</label>
                            <input class="record-editor-input" id="name" value="Ap GIG Cymru">
                        </div>
                        <div class="record-editor-field" data-key="detail" data-kind="textarea" data-invalid="">
                            <label class="record-editor-label" for="detail">Manylion</label>
                            <p class="record-editor-error" id="detail-error"><span class="record-editor-error-prefix">Gwall:</span> Rhowch fanylion</p>
                            <textarea class="record-editor-textarea" id="detail" aria-invalid="true" aria-describedby="detail-error"></textarea>
                        </div>
                    </div>
                    <div class="record-editor-actions">
                        <button class="button record-editor-confirm" type="submit">Cadw'r newidiadau</button>
                        <button class="button record-editor-cancel" type="button">Canslo</button>
                    </div>
                </form>
            </div>
        </dialog>`;
    const dialog = document.querySelector("dialog")!;
    dialog.showModal();
    return dialog;
}

function load(path: string): void {
    style = document.createElement("style");
    style.textContent = themes[path];
    document.head.append(style);
}

test("every theme is loaded", () => {
    expect(names.length).toBe(74);
});

test.each(names)(
    "%s: centred at 320px, the fields stack, fill the width and an invalid one is marked",
    async (path) => {
        await page.viewport(320, 640);
        load(path);
        const dialog = editor("center");
        const d = dialog.getBoundingClientRect();
        expect(d.left).toBeGreaterThanOrEqual(0);
        expect(d.right).toBeLessThanOrEqual(320);
        expect(Math.abs(d.left - (320 - d.right))).toBeLessThanOrEqual(2);
        const [first, second] = [...dialog.querySelectorAll<HTMLElement>(".record-editor-field")];
        expect(second.getBoundingClientRect().top).toBeGreaterThan(
            first.getBoundingClientRect().bottom,
        );
        const input = dialog
            .querySelector<HTMLElement>(".record-editor-input")!
            .getBoundingClientRect();
        const field = first.getBoundingClientRect();
        expect(input.width).toBeGreaterThan(field.width - 2);
        expect(input.right).toBeLessThanOrEqual(field.right + 1);
        expect(getComputedStyle(second).borderInlineStartStyle).not.toBe("none");
        expect(getComputedStyle(first).borderInlineStartStyle).toBe("none");
        const close = dialog
            .querySelector<HTMLElement>(".record-editor-dialog-close")!
            .getBoundingClientRect();
        expect(close.width).toBeGreaterThanOrEqual(24);
        expect(close.height).toBeGreaterThanOrEqual(24);
        const body = dialog.querySelector<HTMLElement>(".record-editor-dialog-body")!;
        expect(body.scrollWidth).toBeLessThanOrEqual(body.clientWidth + 1);
        dialog.close();
    },
);

test.each(names)(
    "%s: data-placement=side docks it to the inline end, full height",
    async (path) => {
        await page.viewport(1024, 700);
        load(path);
        const dialog = editor("side");
        const d = dialog.getBoundingClientRect();
        expect(Math.abs(d.right - 1024)).toBeLessThanOrEqual(1);
        expect(Math.abs(d.top)).toBeLessThanOrEqual(1);
        expect(Math.abs(d.height - 700)).toBeLessThanOrEqual(1);
        expect(d.width).toBeLessThan(1024);
        dialog.close();
    },
);

// The select and the textarea have no `-input` class, so they once drew as the browser's own 13px controls.
test.each(names)(
    "%s: the select and the textarea match the theme's select and text input",
    async (path) => {
        await page.viewport(800, 700);
        load(path);
        document.body.innerHTML = `<form class="record-editor">
            <input class="text-input" id="input">
            <select class="select" id="select"><option>Un</option></select>
            <input class="record-editor-input" id="re-input">
            <select class="record-editor-select" id="re-select"><option>Un</option></select>
            <textarea class="record-editor-textarea" id="re-textarea"></textarea></form>`;
        const el = (id: string) => document.getElementById(id)!;
        const look = (id: string) => {
            const s = getComputedStyle(el(id));
            return [
                s.fontSize,
                s.color,
                s.backgroundColor,
                s.borderTopWidth,
                s.borderTopColor,
                s.borderTopLeftRadius,
            ];
        };
        expect(look("re-select")).toEqual(look("select"));
        expect(look("re-textarea")).toEqual(look("input"));
        expect(look("re-input")).toEqual(look("input"));
        const height = (id: string) => el(id).getBoundingClientRect().height;
        expect(Math.abs(height("re-select") - height("select"))).toBeLessThanOrEqual(1);
        // The practitioner themes are dense by design; no theme goes below 24px (WCAG 2.5.8).
        expect(height("re-select")).toBeGreaterThanOrEqual(24);
        // An invalid or disabled one looks it, as the text input does (a plain select too).
        for (const id of ["re-select", "re-textarea", "select", "input"]) {
            el(id).style.transition = "none";
            el(id).setAttribute("aria-invalid", "true");
        }
        const invalid = getComputedStyle(el("input")).borderTopColor;
        for (const id of ["re-select", "re-textarea", "select"])
            expect(getComputedStyle(el(id)).borderTopColor, id).toBe(invalid);
        for (const id of ["re-select", "re-textarea", "select", "input"])
            (el(id) as HTMLInputElement).disabled = true;
        const disabled = getComputedStyle(el("input")).backgroundColor;
        for (const id of ["re-select", "re-textarea", "select"])
            expect(getComputedStyle(el(id)).backgroundColor, id).toBe(disabled);
    },
);
