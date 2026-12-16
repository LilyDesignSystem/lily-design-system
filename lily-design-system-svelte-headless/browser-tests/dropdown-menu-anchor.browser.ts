// DropdownMenu's popup is anchored to its trigger however it opens (tasks.md P85-T8, the Roadmaps language menu): a click
// through commandfor makes the trigger the implicit anchor, and an ArrowDown opening, through showPopover, passes it as
// `source`. With `position-area` and no explicit anchor, both put the popup under the button, never at the top left.
// Only where the browser has CSS anchor positioning.
import { createRawSnippet, flushSync, mount, unmount } from "svelte";
import { afterEach, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import DropdownMenu from "../components/DropdownMenu/DropdownMenu.svelte";

const items = createRawSnippet(() => ({
    render: () =>
        '<div><div role="menuitemradio" aria-checked="false" tabindex="-1">English</div><div role="menuitemradio" aria-checked="true" tabindex="-1">Cymraeg</div></div>',
}));
const anchored = globalThis.CSS?.supports?.("position-area: block-end") ?? false;
let mounted: Record<string, unknown> | undefined;
let host: HTMLElement | undefined;

afterEach(() => {
    if (mounted) unmount(mounted);
    mounted = undefined;
    host?.remove();
});

function setUp() {
    host = document.createElement("div");
    host.style.cssText = "position: absolute; top: 300px; left: 300px";
    document.body.append(host);
    mounted = mount(DropdownMenu, {
        target: host,
        props: {
            label: "Language",
            children: items,
            popupAttributes: {
                style: "position: absolute; inset: auto; margin: 0; position-area: block-end span-inline-end",
            },
        },
    });
    flushSync();
    return {
        button: host.querySelector<HTMLButtonElement>(".dropdown-menu-trigger")!,
        popup: host.querySelector<HTMLElement>(".dropdown-menu-popup")!,
    };
}

test.runIf(anchored)("an ArrowDown opening sits under the trigger, as a click does", async () => {
    const { button, popup } = setUp();
    button.focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect.poll(() => popup.matches(":popover-open")).toBe(true);
    const below = button.getBoundingClientRect().bottom;
    expect(popup.getBoundingClientRect().top).toBeGreaterThanOrEqual(below - 1);
    expect(popup.getBoundingClientRect().top).toBeLessThan(below + 50);
    await userEvent.keyboard("{Escape}");
    await userEvent.click(button);
    await expect.poll(() => popup.matches(":popover-open")).toBe(true);
    expect(popup.getBoundingClientRect().top).toBeGreaterThanOrEqual(below - 1);
});
