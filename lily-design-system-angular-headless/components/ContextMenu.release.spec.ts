// A right-click's own release does not close the context menu it opened (tasks.md P75-T1): the component wires
// shared/context-menu-release.ts while it is open. jsdom has no light dismiss, so the toggle a browser fires is
// dispatched by hand.
import { TestBed } from "@angular/core/testing";
import { describe, expect, test } from "vitest";

import { ContextMenu } from "./ContextMenu";

function closed(): Event {
    return Object.assign(new Event("toggle"), { newState: "closed", oldState: "open" });
}

async function opened() {
    const fixture = TestBed.createComponent(ContextMenu);
    fixture.componentRef.setInput("label", "Actions");
    fixture.componentRef.setInput("open", true);
    fixture.detectChanges();
    await fixture.whenStable();
    const menu = fixture.nativeElement.querySelector(".context-menu") as HTMLElement;
    return { fixture, menu };
}

describe("ContextMenu and the release of the press that opened it", () => {
    test("a close straight after the opening press's release is undone", async () => {
        const { fixture, menu } = await opened();
        document.dispatchEvent(new Event("pointerup"));
        menu.dispatchEvent(closed());
        expect(fixture.componentInstance.open()).toBe(true);
    });

    test("after a new press, a close stands", async () => {
        const { fixture, menu } = await opened();
        document.dispatchEvent(new Event("pointerdown"));
        document.dispatchEvent(new Event("pointerup"));
        menu.dispatchEvent(closed());
        expect(fixture.componentInstance.open()).toBe(false);
    });
});
