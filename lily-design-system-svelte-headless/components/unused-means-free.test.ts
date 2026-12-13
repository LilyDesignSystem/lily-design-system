// Unused means free (tasks.md P82-T2, spec/headless): a closed popup, a hidden tooltip, a collapsed panel or a paused
// carousel keeps no timers, intervals or document- and window-level listeners. Each audited component is rendered at
// rest, with the timers faked and the document's and window's addEventListener watched, and nothing may be outstanding.
import { render } from "@testing-library/svelte";
import { createRawSnippet, tick } from "svelte";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import Combobox from "./Combobox/Combobox.svelte";
import ContextMenu from "./ContextMenu/ContextMenu.svelte";
import Carousel from "./Carousel/Carousel.svelte";
import DropdownMenu from "./DropdownMenu/DropdownMenu.svelte";
import TimeoutDialog from "./TimeoutDialog/TimeoutDialog.svelte";
import Toast from "./Toast/Toast.svelte";
import TooltipHost from "./Tooltip/TooltipTriggerTestHost.svelte";

const text = (s: string) => createRawSnippet(() => ({ render: () => `<span>${s}</span>` }));
const option = createRawSnippet(() => ({ render: () => `<div role="option">Apple</div>` }));
const item = createRawSnippet(() => ({ render: () => `<button role="menuitem">Edit</button>` }));

// Svelte's own, added once per document and shared by every component, not this component's: its event delegation
// (handle_event_propagation, one per event type) and the form-reset listener behind bind:value.
const framework = (type: string, name: string) =>
    name === "handle_event_propagation" || (type === "reset" && name === "");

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
});

async function atRest(): Promise<void> {
    await tick();
    await vi.advanceTimersByTimeAsync(0);
    await tick();
}

const cases: [string, () => void][] = [
    [
        "a closed combobox",
        () =>
            render(Combobox, {
                props: {
                    label: "Fruit",
                    resultCount: 1,
                    resultsLabel: (n: number) => `${n} result`,
                    children: option,
                },
            }),
    ],
    ["a hidden tooltip", () => render(TooltipHost)],
    ["a toast", () => render(Toast, { props: { children: text("Saved") } })],
    [
        "a closed timeout dialog",
        () =>
            render(TimeoutDialog, { props: { label: "Session", children: text("Still there?") } }),
    ],
    [
        "a carousel",
        () => render(Carousel, { props: { label: "Gallery", children: text("slide") } }),
    ],
    [
        "a closed dropdown menu",
        () => render(DropdownMenu, { props: { label: "Options", children: item } }),
    ],
    [
        "a closed context menu",
        () => render(ContextMenu, { props: { label: "Actions", open: false, children: item } }),
    ],
];

describe("unused means free", () => {
    for (const [name, mount] of cases)
        test(`${name} keeps no timers and no document or window listeners`, async () => {
            mount();
            await atRest();
            expect(vi.getTimerCount()).toBe(0);
            expect(added).toEqual([]);
        });
});
