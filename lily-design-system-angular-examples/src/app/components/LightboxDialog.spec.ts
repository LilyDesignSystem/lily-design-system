import { describe, expect, test } from "vitest";
import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";

import { LightboxDialog } from "./LightboxDialog";

@Component({
    standalone: true,
    imports: [LightboxDialog],
    template: `<lily-lightbox-dialog
        label="Harbour, photo 2 of 3"
        closeLabel="Close"
        className="extra"
        [previousLabel]="previousLabel"
        [nextLabel]="nextLabel"
        [(open)]="open"
        (previous)="log.push('previous')"
        (next)="log.push('next')"
    >
        <p>PICTURE</p>
        <span caption>At dawn</span>
    </lily-lightbox-dialog>`,
})
class Host {
    open = true;
    previousLabel = "";
    nextLabel = "";
    log: string[] = [];
}

function make(set: Partial<Host> = {}) {
    const fixture = TestBed.createComponent(Host);
    Object.assign(fixture.componentInstance, set);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const dialog = () => root.querySelector("dialog");
    const key = (init: KeyboardEventInit) => {
        dialog()!.dispatchEvent(
            new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init }),
        );
        fixture.detectChanges();
    };
    return { fixture, root, dialog, key, host: fixture.componentInstance };
}

describe("LightboxDialog", () => {
    test("renders nothing while closed", () => {
        expect(make({ open: false }).dialog()).toBeNull();
    });

    test("is a modal dialog named by its label, with the close button first and focus inside", () => {
        const { dialog } = make();
        const d = dialog()!;
        expect(d.className).toContain("lightbox-dialog");
        expect(d.classList.contains("extra")).toBe(true);
        expect(d.getAttribute("aria-label")).toBe("Harbour, photo 2 of 3");
        expect(d.getAttribute("aria-modal")).toBe("true");
        expect(d.firstElementChild!.className).toBe("lightbox-dialog-close");
        expect(d.firstElementChild!.textContent).toBe("Close");
        expect(d.contains(document.activeElement)).toBe(true);
        expect(d.querySelector("figure.lightbox-dialog-figure p")!.textContent).toBe("PICTURE");
        expect(d.querySelector("figcaption.lightbox-dialog-caption")!.textContent!.trim()).toBe(
            "At dawn",
        );
        expect(d.querySelector(".lightbox-dialog-previous")).toBeNull();
    });

    test("the close button and Escape close it", () => {
        const first = make();
        first.dialog()!.querySelector<HTMLButtonElement>(".lightbox-dialog-close")!.click();
        first.fixture.detectChanges();
        expect(first.host.open).toBe(false);
        expect(first.dialog()).toBeNull();
        const second = make();
        second.key({ key: "Escape" });
        expect(second.host.open).toBe(false);
    });

    test("previous and next buttons, and the arrows, emit; modifier arrows do not", () => {
        const { dialog, key, host, fixture } = make({
            previousLabel: "Previous",
            nextLabel: "Next",
        });
        dialog()!.querySelector<HTMLButtonElement>(".lightbox-dialog-previous")!.click();
        dialog()!.querySelector<HTMLButtonElement>(".lightbox-dialog-next")!.click();
        fixture.detectChanges();
        key({ key: "ArrowLeft" });
        key({ key: "ArrowRight" });
        key({ key: "ArrowRight", altKey: true });
        key({ key: "ArrowLeft", metaKey: true });
        key({ key: "ArrowUp" });
        expect(host.log).toEqual(["previous", "next", "previous", "next"]);
    });

    test("right-to-left swaps the arrows", () => {
        const { dialog, key, host } = make({ previousLabel: "Previous", nextLabel: "Next" });
        dialog()!.style.direction = "rtl";
        key({ key: "ArrowLeft" });
        expect(host.log).toEqual(["next"]);
    });

    test("an arrow without its button does nothing", () => {
        const { key, host, dialog } = make({ nextLabel: "Next" });
        key({ key: "ArrowLeft" });
        expect(host.log).toEqual([]);
        expect(dialog()).not.toBeNull();
    });
});
