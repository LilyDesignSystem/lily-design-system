// ContextMenu and Tab in a real browser (tasks.md P87-T16): Tab closes the menu, the browser hands focus back to what had
// it, and Tab goes on from there, though the menu itself sits elsewhere in the page.
import { createRawSnippet, flushSync, mount, unmount } from "svelte";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import ContextMenu from "../components/ContextMenu/ContextMenu.svelte";

const children = createRawSnippet(() => ({
    render: () => '<div role="menuitem" tabindex="-1">Copy</div>',
}));

test("Tab from a context menu's item lands after the control that opened it", async () => {
    const host = document.body.appendChild(document.createElement("div"));
    host.innerHTML =
        '<input aria-label="First"><span></span><input id="opener" aria-label="Opener"><input id="after" aria-label="After">';
    host.querySelector<HTMLElement>("#opener")!.focus();
    const mounted = mount(ContextMenu, {
        target: host.querySelector("span")!,
        props: { label: "Actions", open: true, children },
    });
    flushSync();
    try {
        expect(document.activeElement?.textContent).toBe("Copy");
        await userEvent.keyboard("{Tab}");
        expect(document.activeElement?.id).toBe("after");
        expect(host.querySelector(".context-menu")!.matches(":popover-open")).toBe(false);
    } finally {
        unmount(mounted);
        host.remove();
    }
});
