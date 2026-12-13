// Unused means free (tasks.md P82-T2, spec/headless): a closed popup, a hidden tooltip, a collapsed panel or a paused
// carousel keeps no timers, intervals or document- and window-level listeners. Each audited component is rendered at
// rest, with the timers faked and the document's and window's addEventListener watched, and nothing may be outstanding.
import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import Carousel from "./Carousel";
import Combobox from "./Combobox";
import ContextMenu from "./ContextMenu";
import DropdownMenu from "./DropdownMenu";
import TimeoutDialog from "./TimeoutDialog";
import Toast from "./Toast";
import Tooltip from "./Tooltip";

// React DOM's own, added once per document and shared by every component, not this component's: its event system's
// dispatchers (the document selectionchange it listens to for input events).
const framework = (_type: string, name: string) => name.startsWith("bound dispatch");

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

const cases: [string, () => unknown][] = [
    [
        "a closed combobox",
        () =>
            render(
                <Combobox
                    label="Fruit"
                    resultCount={1}
                    resultsLabel={(n: number) => `${n} result`}
                >
                    <div role="option">Apple</div>
                </Combobox>,
            ),
    ],
    [
        "a hidden tooltip",
        () =>
            render(
                <>
                    <button
                        type="button"
                        id="save"
                        aria-describedby="save-tip"
                    >
                        Save
                    </button>
                    <Tooltip
                        id="save-tip"
                        label="Save the draft"
                        triggerId="save"
                    />
                </>,
            ),
    ],
    ["a toast", () => render(<Toast>Saved</Toast>)],
    [
        "a closed timeout dialog",
        () => render(<TimeoutDialog label="Session">Still there?</TimeoutDialog>),
    ],
    ["a carousel", () => render(<Carousel label="Gallery">slide</Carousel>)],
    [
        "a closed dropdown menu",
        () =>
            render(
                <DropdownMenu label="Options">
                    <button role="menuitem">Edit</button>
                </DropdownMenu>,
            ),
    ],
    [
        "a closed context menu",
        () =>
            render(
                <ContextMenu
                    label="Actions"
                    open={false}
                >
                    <button role="menuitem">Edit</button>
                </ContextMenu>,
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
