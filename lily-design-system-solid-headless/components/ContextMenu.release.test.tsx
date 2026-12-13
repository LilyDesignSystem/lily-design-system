// A right-click's own release does not close the context menu it opened (tasks.md P75-T1): the component wires
// shared/context-menu-release.ts while it is open. jsdom has no light dismiss, so the toggle a browser fires is
// dispatched by hand.
import { render } from "@solidjs/testing-library";
import { describe, expect, test, vi } from "vitest";

import Subject from "./ContextMenu";

function closed(): Event {
    return Object.assign(new Event("toggle"), { newState: "closed", oldState: "open" });
}

function opened() {
    const onChange = vi.fn();
    const { container } = render(() => (
        <Subject
            label="Actions"
            open
            onChange={onChange}
        >
            <div
                role="menuitem"
                tabindex={-1}
            >
                Cut
            </div>
        </Subject>
    ));
    return { menu: container.querySelector<HTMLElement>(".context-menu")!, onChange };
}

describe("ContextMenu and the release of the press that opened it", () => {
    test("a close straight after the opening press's release is undone", () => {
        const { menu, onChange } = opened();
        document.dispatchEvent(new Event("pointerup"));
        menu.dispatchEvent(closed());
        expect(onChange).not.toHaveBeenCalledWith(false);
    });

    test("after a new press, a close stands", () => {
        const { menu, onChange } = opened();
        document.dispatchEvent(new Event("pointerdown"));
        document.dispatchEvent(new Event("pointerup"));
        menu.dispatchEvent(closed());
        expect(onChange).toHaveBeenCalledWith(false);
    });
});
