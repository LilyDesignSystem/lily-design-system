// @vitest-environment jsdom
// Unused means free (tasks.md P82-T2, spec/headless): a closed popup, a hidden tooltip, a collapsed panel or a paused
// carousel keeps no timers, intervals or document- and window-level listeners. Each audited macro is rendered at rest,
// with its client script started where it has one, the timers faked and the document's and window's addEventListener
// watched, and nothing may be outstanding. Toast, timeout dialog, carousel and the two menus are markup only.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "../test/render.js";
import { attachAccordionCheckbox } from "./macro-keys.js";
import { initCombobox } from "./combobox/combobox.js";
import { autoInit as tooltips } from "./tooltip/tooltip-trigger.js";

let added = [];
beforeEach(() => {
    vi.useFakeTimers();
    added = [];
    for (const target of [document, window]) {
        const original = target.addEventListener.bind(target);
        vi.spyOn(target, "addEventListener").mockImplementation((type, listener, options) => {
            added.push(`${target === document ? "document" : "window"}:${type}`);
            original(type, listener, options);
        });
    }
});
afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    document.body.innerHTML = "";
});

// Rendered once, before the clock is faked: the template engine's own scheduling is not a component's.
const body = (name, params) => render(name, params).document.body.innerHTML;
const html = {
    accordion: body("accordion-checkbox", { id: "a", label: "More" }),
    combobox: body("combobox", { id: "fruit", label: "Fruit" }),
    tooltip: body("tooltip", { id: "t", text: "Save the draft", trigger: "save" }),
    toast: body("toast", { label: "Saved" }),
    timeoutDialog: body("timeout-dialog", { label: "Session", text: "Still there?" }),
    carousel: body("carousel", { label: "Top stories" }),
    dropdownMenu: body("dropdown-menu", { label: "Options" }),
    contextMenu: body("context-menu", { label: "Actions" }),
};

const cases = [
    [
        "a collapsed accordion checkbox",
        () => {
            document.body.innerHTML = html.accordion;
            attachAccordionCheckbox(document.querySelector(".accordion-checkbox"));
        },
    ],
    [
        "a closed combobox",
        () => {
            document.body.innerHTML = html.combobox;
            initCombobox(document.querySelector(".combobox"));
        },
    ],
    [
        "a hidden tooltip",
        () => {
            document.body.innerHTML = `<button type="button" id="save">Save</button>${html.tooltip}`;
            tooltips();
        },
    ],
    ["a toast", () => (document.body.innerHTML = html.toast)],
    ["a closed timeout dialog", () => (document.body.innerHTML = html.timeoutDialog)],
    ["a carousel", () => (document.body.innerHTML = html.carousel)],
    ["a closed dropdown menu", () => (document.body.innerHTML = html.dropdownMenu)],
    ["a closed context menu", () => (document.body.innerHTML = html.contextMenu)],
];

describe("unused means free", () => {
    for (const [name, mount] of cases)
        it(`${name} keeps no timers and no document or window listeners`, async () => {
            mount();
            await vi.advanceTimersByTimeAsync(0);
            expect(vi.getTimerCount()).toBe(0);
            expect(added).toEqual([]);
        });
});
