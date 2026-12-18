// A compact Welsh form in both NHS Wales DHCW themes, at 320px and at 200% text (the Roadmaps DHCW tracker, "Secondary
// actions in narrow forms" and "Show how adjacent controls wrap in .record-editor-control-row"; WCAG 1.4.10, 1.4.4).
// A date with its Heddiw action, a choice with a long label, hint and error, a label with a secondary action beside it,
// and a full-width submit. 200% is the reader's own text size: the root font size doubled, in a 640px window.
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import light from "../../themes/united-kingdom-national-health-service-wales-dhcw-design-system.css?raw";
import dark from "../../themes/united-kingdom-national-health-service-wales-dhcw-design-system-dark.css?raw";

let style: HTMLStyleElement | undefined;
afterEach(async () => {
    style?.remove();
    document.documentElement.style.fontSize = "";
    document.documentElement.removeAttribute("lang");
    document.body.innerHTML = "";
    await page.viewport(414, 896);
});

function form(): HTMLDialogElement {
    document.documentElement.lang = "cy";
    document.body.innerHTML = `
        <dialog class="record-editor-dialog" data-placement="center" aria-labelledby="h">
            <div class="record-editor-dialog-header">
                <h2 class="record-editor-dialog-heading" id="h">Ychwanegu eitem at y map trywydd</h2>
                <button class="record-editor-dialog-close" type="button" aria-label="Cau">x</button>
            </div>
            <div class="record-editor-dialog-body">
                <form class="record-editor" data-density="high" aria-label="Eitem" novalidate>
                    <div class="record-editor-fields">
                        <div class="record-editor-field" data-key="start" data-kind="date">
                            <label class="record-editor-label" for="start">Dyddiad dechrau disgwyliedig y gwaith</label>
                            <div class="record-editor-control-row">
                                <input class="record-editor-input" type="date" id="start" value="2026-12-18">
                                <button class="button" type="button" data-variant="secondary">Heddiw</button>
                            </div>
                        </div>
                        <div class="record-editor-field" data-key="family" data-kind="select" data-invalid="">
                            <label class="record-editor-label" for="family">Teulu gwasanaethau cyhoeddus digidol</label>
                            <p class="record-editor-hint" id="family-hint">Dewiswch y teulu sy'n disgrifio'r gwaith orau</p>
                            <p class="record-editor-error" id="family-error"><span class="record-editor-error-prefix">Gwall:</span> Dewiswch deulu gwasanaethau cyhoeddus digidol</p>
                            <div class="record-editor-control-row">
                                <select class="record-editor-select" id="family" aria-invalid="true" aria-describedby="family-hint family-error"><option>Cofnodion iechyd a gofal electronig</option></select>
                            </div>
                        </div>
                        <div class="record-editor-field" data-key="organisations" data-kind="text">
                            <div class="record-editor-control-row">
                                <span class="record-editor-label">Sefydliadau sy'n cymryd rhan</span>
                                <button class="button" type="button" data-variant="secondary">Ychwanegu sefydliadau</button>
                            </div>
                        </div>
                    </div>
                    <div class="record-editor-actions">
                        <button class="button record-editor-confirm" type="submit">Cadw'r newidiadau</button>
                    </div>
                </form>
            </div>
        </dialog>`;
    const dialog = document.querySelector("dialog")!;
    dialog.showModal();
    return dialog;
}

test.each([
    ["light, 320px", light, 320, ""],
    ["dark, 320px", dark, 320, ""],
    ["light, 200% text", light, 640, "200%"],
    ["dark, 200% text", dark, 640, "200%"],
] as const)(
    "DHCW %s: a compact Welsh form wraps and clips nothing",
    async (_, css, width, size) => {
        await page.viewport(width, 900);
        style = document.createElement("style");
        style.textContent = css;
        document.head.append(style);
        document.documentElement.style.fontSize = size;
        const dialog = form();
        const body = dialog.querySelector<HTMLElement>(".record-editor-dialog-body")!;
        expect(body.scrollWidth).toBeLessThanOrEqual(body.clientWidth + 1);
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(width);
        const box = (el: Element) => el.getBoundingClientRect();
        const inner = box(body);
        // Every word, control and action is inside the body, and none clips its own text.
        for (const el of body.querySelectorAll<HTMLElement>(
            "label, .record-editor-label, p, button, input, select",
        )) {
            const name = el.id || el.textContent!.trim();
            expect(box(el).left, name).toBeGreaterThanOrEqual(inner.left - 1);
            expect(box(el).right, name).toBeLessThanOrEqual(inner.right + 1);
            if (!el.matches("input, select") && getComputedStyle(el).display !== "inline")
                expect(el.scrollWidth, name).toBeLessThanOrEqual(el.clientWidth + 1);
        }
        // What shares a row never overlaps: side by side, or wrapped below.
        for (const row of body.querySelectorAll(".record-editor-control-row")) {
            const [a, b] = [...row.children].map(box);
            if (b) expect(a.right <= b.left + 1 || a.bottom <= b.top + 1).toBe(true);
        }
        // The secondary actions stay compact; the submit button fills the row at 320px.
        const actions = [...body.querySelectorAll<HTMLElement>('[data-variant="secondary"]')];
        expect(actions.length).toBe(2);
        for (const a of actions)
            expect(box(a).width).toBeLessThan(box(a.closest(".record-editor-field")!).width - 8);
        if (width === 320) {
            const submit = body.querySelector("[type=submit]")!;
            expect(box(submit).width).toBeGreaterThanOrEqual(box(submit.parentElement!).width - 1);
        }
        // The choice is as tall as a target, beside a date that is.
        expect(box(body.querySelector("#family")!).height).toBeGreaterThanOrEqual(40);
        dialog.close();
    },
);
