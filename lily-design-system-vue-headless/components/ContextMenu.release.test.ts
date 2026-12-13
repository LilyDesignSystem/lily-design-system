// A right-click's own release does not close the context menu it opened (tasks.md P75-T1): the component wires
// shared/context-menu-release.ts while it is open. jsdom has no light dismiss, so the toggle a browser fires is
// dispatched by hand.
import { render } from "@testing-library/vue";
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
});
