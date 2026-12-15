import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { describe, expect, test } from "vitest";
import { RecordEditorDialog } from "./record-editor-dialog.component";

@Component({
    standalone: true,
    imports: [RecordEditorDialog],
    template: `
    <lily-record-editor-dialog
      [(open)]="open"
      heading="Edit roadmap"
      closeLabel="Close"
      [placement]="placement()"
      [headingLevel]="level()"
      [busy]="busy()"
      [returnFocus]="fallback"
      (closeRequested)="requests.push($event)"
    >
      <label for="t">Title</label><input id="t" />
    </lily-record-editor-dialog>
  `,
})
class Host {
    open = signal(false);
    placement = signal<"center" | "side">("center");
    level = signal<2 | 3>(2);
    busy = signal(false);
    requests: string[] = [];
    fallbackElement: HTMLElement | null = null;
    fallback = () => this.fallbackElement;
}

function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const dialog = root.querySelector("dialog")!;
    const set = async (change: (host: Host) => void) => {
        change(fixture.componentInstance);
        fixture.detectChanges();
        await fixture.whenStable();
    };
    return { fixture, root, dialog, host: fixture.componentInstance, set };
}

describe("RecordEditorDialog", () => {
    test("a dialog named by its heading, with data-placement, closed until open", async () => {
        const { root, dialog, set } = setup();
        await set((host) => host.placement.set("side"));
        expect(dialog.className).toContain("record-editor-dialog");
        expect(dialog.open).toBe(false);
        expect(dialog.getAttribute("data-placement")).toBe("side");
        expect(dialog.getAttribute("aria-modal")).toBe("true");
        const heading = root.querySelector("h2")!;
        expect(dialog.getAttribute("aria-labelledby")).toBe(heading.id);
        expect(heading.textContent).toBe("Edit roadmap");
    });

    test("open shows it modally and focuses the first field, not the close button", async () => {
        const { root, dialog, set } = setup();
        await set((host) => host.open.set(true));
        expect(dialog.open).toBe(true);
        expect(document.activeElement).toBe(root.querySelector("#t"));
    });

    test("the close button and Escape request closing with a reason; the dialog stays open", async () => {
        const { root, dialog, host, set } = setup();
        await set((h) => h.open.set(true));
        root.querySelector<HTMLButtonElement>(".record-editor-dialog-close")!.click();
        expect(host.requests).toEqual(["close"]);
        const escape = new Event("cancel", { cancelable: true });
        dialog.dispatchEvent(escape);
        expect(host.requests).toEqual(["close", "escape"]);
        expect(escape.defaultPrevented).toBe(true);
        expect(dialog.open).toBe(true);
    });

    test("busy refuses both requests", async () => {
        const { root, dialog, host, set } = setup();
        await set((h) => {
            h.open.set(true);
            h.busy.set(true);
        });
        const close = root.querySelector<HTMLButtonElement>(".record-editor-dialog-close")!;
        expect(close.getAttribute("aria-disabled")).toBe("true");
        close.click();
        dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
        expect(host.requests).toEqual([]);
    });

    test("closing returns focus to the opener, or to the fallback when the opener is gone", async () => {
        const opener = document.createElement("button");
        const fallback = document.createElement("h1");
        fallback.tabIndex = -1;
        document.body.append(opener, fallback);
        const { set } = setup();
        await set((h) => (h.fallbackElement = fallback));
        opener.focus();
        await set((h) => h.open.set(true));
        await set((h) => h.open.set(false));
        expect(document.activeElement).toBe(opener);

        opener.focus();
        await set((h) => h.open.set(true));
        opener.remove();
        await set((h) => h.open.set(false));
        expect(document.activeElement).toBe(fallback);
        fallback.remove();
    });

    test("headingLevel picks the heading element", async () => {
        const { root, set } = setup();
        await set((h) => h.level.set(3));
        expect(root.querySelector("h3")!.textContent).toBe("Edit roadmap");
    });
});
