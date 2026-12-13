// Unused means free (tasks.md P82-T2, spec/headless): a closed popup, a hidden tooltip, a collapsed panel or a paused
// carousel keeps no timers, intervals or document- and window-level listeners. Each audited component is rendered at
// rest, with the timers faked and the document's and window's addEventListener watched, and nothing may be outstanding.
import { render } from "@testing-library/vue";
import { defineComponent, h } from "vue";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import Carousel from "./Carousel.vue";
import Combobox from "./Combobox.vue";
import ContextMenu from "./ContextMenu.vue";
import DropdownMenu from "./DropdownMenu.vue";
import TimeoutDialog from "./TimeoutDialog.vue";
import Toast from "./Toast.vue";
import Tooltip from "./Tooltip.vue";

const TooltipHost = defineComponent({
    render: () => [
        h("button", { type: "button", id: "save", "aria-describedby": "save-tip" }, "Save"),
        h(Tooltip, { id: "save-tip", label: "Save the draft", triggerId: "save" }),
    ],
});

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
});

const cases: [string, () => unknown][] = [
    [
        "a closed combobox",
        () =>
            render(Combobox, {
                props: {
                    label: "Fruit",
                    resultCount: 1,
                    resultsLabel: (n: number) => `${n} result`,
                },
                slots: { default: "<div role='option'>Apple</div>" },
            }),
    ],
    ["a hidden tooltip", () => render(TooltipHost)],
    ["a toast", () => render(Toast, { slots: { default: "Saved" } })],
    [
        "a closed timeout dialog",
        () =>
            render(TimeoutDialog, {
                props: { label: "Session" },
                slots: { default: "Still there?" },
            }),
    ],
    [
        "a carousel",
        () => render(Carousel, { props: { label: "Gallery" }, slots: { default: "slide" } }),
    ],
    [
        "a closed dropdown menu",
        () =>
            render(DropdownMenu, {
                props: { label: "Options" },
                slots: { default: "<li role='menuitem' tabindex='-1'>Edit</li>" },
            }),
    ],
    [
        "a closed context menu",
        () =>
            render(ContextMenu, {
                props: { label: "Actions", open: false },
                slots: { default: "Items" },
            }),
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
