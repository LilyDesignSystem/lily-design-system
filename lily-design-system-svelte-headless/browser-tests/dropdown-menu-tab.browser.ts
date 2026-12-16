// DropdownMenu and Tab in a real browser (the Roadmaps tracker, tasks.md P87-T16; the APG menu button): Tab on an item
// closes the menu and focus goes on to the control after the button; Shift+Tab to the one before. Never the page's first
// control, and the menu is closed.
import { createRawSnippet, flushSync, mount, unmount } from "svelte";
import { afterEach, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import DropdownMenu from "../components/DropdownMenu/DropdownMenu.svelte";

const items = createRawSnippet(() => ({
    render: () =>
        '<div><div role="menuitem" tabindex="-1">Rename</div><div role="menuitem" tabindex="-1">Archive</div></div>',
}));
let mounted: Record<string, unknown> | undefined;
let host: HTMLElement | undefined;

afterEach(() => {
    if (mounted) unmount(mounted);
    mounted = undefined;
    host?.remove();
});

function setUp() {
    host = document.createElement("div");
    host.innerHTML =
        '<button id="first">First</button><input id="before" aria-label="Before"><span id="slot"></span><input id="after" aria-label="After">';
    document.body.append(host);
    const slot = host.querySelector("#slot")!;
    mounted = mount(DropdownMenu, { target: slot, props: { label: "More", children: items } });
    flushSync();
    const button = host.querySelector<HTMLButtonElement>(".dropdown-menu-trigger")!;
    return { button, popup: host.querySelector<HTMLElement>(".dropdown-menu-popup")! };
}

for (const [keys, target] of [
    ["{Tab}", "after"],
    ["{Shift>}{Tab}{/Shift}", "before"],
] as const) {
    test(`${target === "after" ? "Tab" : "Shift+Tab"} from an item closes the menu and lands ${target} the button`, async () => {
        const { button, popup } = setUp();
        button.focus();
        await userEvent.keyboard("{ArrowDown}");
        expect(document.activeElement?.textContent).toBe("Rename");
        await userEvent.keyboard(keys);
        expect(document.activeElement?.id).toBe(target);
        expect(button.getAttribute("aria-expanded")).toBe("false");
        expect(popup.matches(":popover-open")).toBe(false);
    });
}
