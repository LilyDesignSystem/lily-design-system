// Unused means free (tasks.md P82-T2, spec/headless): a closed popup, a hidden tooltip, a collapsed panel or a paused
// carousel keeps no timers, intervals or document- and window-level listeners. Each audited component is rendered at
// rest, with the timers faked and the document's and window's addEventListener watched, and nothing may be outstanding.
import { TestBed } from "@angular/core/testing";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { Carousel } from "./Carousel";
import { Combobox } from "./Combobox";
import { ContextMenu } from "./ContextMenu";
import { DropdownMenu } from "./DropdownMenu";
import { TimeoutDialog } from "./TimeoutDialog";
import { Toast } from "./Toast";
import { Tooltip } from "./Tooltip";

function mount(component: unknown, inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(component as never);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    return fixture;
}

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

const cases: [string, () => unknown][] = [
    [
        "a closed combobox",
        () =>
            mount(Combobox, {
                label: "Fruit",
                resultCount: 1,
                resultsLabel: (n: number) => `${n} result`,
            }),
    ],
    [
        "a hidden tooltip",
        () => {
            document.body.insertAdjacentHTML(
                "beforeend",
                '<button type="button" id="save" aria-describedby="save-tip">Save</button>',
            );
            return mount(Tooltip, { label: "Save the draft", triggerId: "save" });
        },
    ],
    ["a toast", () => mount(Toast)],
    ["a closed timeout dialog", () => mount(TimeoutDialog, { label: "Session" })],
    ["a carousel", () => mount(Carousel, { label: "Gallery" })],
    ["a closed dropdown menu", () => mount(DropdownMenu, { label: "Options" })],
    ["a closed context menu", () => mount(ContextMenu, { label: "Actions", open: false })],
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
