// A right-click's own release does not close the context menu it opened (tasks.md P75-T1): the component wires
// shared/context-menu-release.ts while it is open. jsdom has no light dismiss, so the toggle a browser fires is
// dispatched by hand.
import { fireEvent, render } from "@testing-library/vue";
import { describe, expect, test } from "vitest";
import { nextTick } from "vue";

import Subject from "./ContextMenu.vue";

function closed(): Event {
    return Object.assign(new Event("toggle"), { newState: "closed", oldState: "open" });
}

async function opened() {
    const view = render(Subject, {
        props: { label: "Actions", open: true },
        slots: { default: '<div role="menuitem" tabindex="-1">Cut</div>' },
    });
    // The watch attaches once the menu element exists, a tick after the first render.
    await nextTick();
    return { menu: view.container.querySelector<HTMLElement>(".context-menu")!, view };
}

describe("ContextMenu and the release of the press that opened it", () => {
    test("a close straight after the opening press's release is undone", async () => {
        const { menu, view } = await opened();
        document.dispatchEvent(new Event("pointerup"));
        menu.dispatchEvent(closed());
        expect(view.emitted()["update:open"]).toBeUndefined();
    });

    test("after a new press, a close stands", async () => {
        const { menu, view } = await opened();
        document.dispatchEvent(new Event("pointerdown"));
        document.dispatchEvent(new Event("pointerup"));
        menu.dispatchEvent(closed());
        expect(view.emitted()["update:open"]).toEqual([[false]]);
    });

    // Every time it opens, the menu gives focus back to what had it, not only the first time.
    test.each([1, 2])(
        "the opener has focus while the menu is shown again, opening %i",
        async (times) => {
            const opener = document.body.appendChild(document.createElement("button"));
            const view = render(Subject, {
                props: {
                    label: "Actions",
                    open: false,
                    "onUpdate:open": (open: boolean) => view.rerender({ open }),
                },
                slots: { default: '<div role="menuitem" tabindex="-1">Cut</div>' },
            });
            const menu = view.container.querySelector<HTMLElement>(".context-menu")!;
            let during: Element | null = null;
            Object.assign(menu, {
                showPopover: () => (during = document.activeElement),
                hidePopover: () => {},
            });
            for (let i = 0; i < times; i++) {
                await view.rerender({ open: false });
                opener.focus();
                await view.rerender({ open: true });
                // Closed by its own key, as a person closes it, before it is opened again.
                if (i < times - 1) await fireEvent.keyDown(menu, { key: "Escape" });
            }
            document.dispatchEvent(new Event("pointerup"));
            menu.dispatchEvent(closed());
            expect(during).toBe(opener);
            opener.remove();
        },
    );
});
