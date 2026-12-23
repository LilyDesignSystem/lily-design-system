// Unused means free (tasks.md P82-T2, spec/headless): a closed popup, a hidden tooltip, a collapsed panel or a paused
// carousel keeps no timers, intervals or document- and window-level listeners. Each audited component is rendered at
// rest, with the timers faked and the document's and window's addEventListener watched, and nothing may be outstanding.
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import "../index.js";

// No framework listeners are expected; any listener counts.
const framework = (_type: string, _name: string) => false;

let added: string[] = [];
beforeEach(() => {
    vi.useFakeTimers();
    added = [];
    for (const target of [document, window] as EventTarget[]) {
        const original = target.addEventListener.bind(target);
        vi.spyOn(target, "addEventListener").mockImplementation((type, listener, options) => {
            const name = (listener as { name?: string } | null)?.name ?? "";
            if (!framework(type, name))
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

const render = (html: string) => document.body.insertAdjacentHTML("beforeend", html);

const cases: [string, () => unknown][] = [
    [
        "a collapsed accordion checkbox",
        () => render('<lily-accordion-checkbox label="More"></lily-accordion-checkbox>'),
    ],
    [
        "a closed combobox",
        () =>
            render(
                '<lily-combobox label="Fruit" result-count="1" results-label="{n} result"><div role="option">Apple</div></lily-combobox>',
            ),
    ],
    [
        "a hidden tooltip",
        () =>
            render(
                '<button type="button" id="save" aria-describedby="save-tip">Save</button><lily-tooltip id="save-tip" label="Save the draft" trigger-id="save"></lily-tooltip>',
            ),
    ],
    ["a toast", () => render("<lily-toast>Saved</lily-toast>")],
    [
        "a closed timeout dialog",
        () => render('<lily-timeout-dialog label="Session">Still there?</lily-timeout-dialog>'),
    ],
    ["a carousel", () => render('<lily-carousel label="Gallery">slide</lily-carousel>')],
    [
        "a closed dropdown menu",
        () =>
            render(
                '<lily-dropdown-menu label="Options"><button role="menuitem">Edit</button></lily-dropdown-menu>',
            ),
    ],
    [
        "a closed context menu",
        () =>
            render(
                '<lily-context-menu label="Actions"><button role="menuitem">Edit</button></lily-context-menu>',
            ),
    ],
];

describe("unused means free", () => {
    for (const [name, mount] of cases)
        test(`${name} keeps no timers and no document or window listeners`, async () => {
            mount();
            await vi.advanceTimersByTimeAsync(0);
            expect(vi.getTimerCount()).toBe(0);
            expect(added).toEqual([]);
        });
});
