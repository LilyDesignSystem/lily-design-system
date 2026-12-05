import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { afterEach, describe, expect, test } from "vitest";

import { RailLink } from "./RailLink";
import { RailNav } from "./RailNav";

@Component({
    standalone: true,
    imports: [RailNav, RailLink],
    template: `<lily-rail-nav
        label="Main"
        expandLabel="Expand navigation"
        collapseLabel="Collapse navigation"
        className="extra"
        [(expanded)]="expanded"
        [collapsible]="collapsible"
    >
        <span icon>M</span>
        <ul>
            <li><lily-rail-link href="/roadmaps" label="Roadmaps" initials="Ro" [current]="true" /></li>
            <li><lily-rail-link href="/reports" label="Reports" target="_blank"><span icon>R</span></lily-rail-link></li>
        </ul>
    </lily-rail-nav>`,
})
class Host {
    expanded = signal(true);
    collapsible = true;
}

let element: HTMLElement | undefined;
afterEach(() => element?.remove());

async function mount(setup: (host: Host) => void = () => {}) {
    const fixture = TestBed.createComponent(Host);
    setup(fixture.componentInstance);
    element = fixture.nativeElement as HTMLElement;
    document.body.appendChild(element);
    const settle = async () => {
        fixture.detectChanges();
        await fixture.whenStable();
    };
    await settle();
    const find = <T extends HTMLElement = HTMLElement>(selector: string) =>
        element!.querySelector<T>(selector)!;
    const shown = () =>
        Array.from(element!.querySelectorAll<HTMLElement>(".rail-nav-tooltip, .rail-link-tooltip"))
            .filter((el) => !el.hidden)
            .map((el) => el.textContent?.trim());
    return { host: fixture.componentInstance, find, shown, settle };
}

describe("RailNav", () => {
    test("is a named nav; the button folds and expands, renames itself and keeps focus", async () => {
        const { find, settle, host } = await mount();
        const nav = find("nav.rail-nav.extra");
        const button = find("button.rail-nav-toggle");
        expect(nav.getAttribute("aria-label")).toBe("Main");
        expect(nav.getAttribute("data-state")).toBe("expanded");
        expect(button.textContent).toContain("Collapse navigation");
        button.focus();
        button.click();
        await settle();
        expect(nav.getAttribute("data-state")).toBe("compact");
        expect(button.textContent).toContain("Expand navigation");
        expect(document.activeElement).toBe(button);
        expect(host.expanded()).toBe(false);
    });

    test("the application can set the state", async () => {
        const { find, settle, host } = await mount((h) => h.expanded.set(false));
        expect(find("nav").getAttribute("data-state")).toBe("compact");
        host.expanded.set(true);
        await settle();
        expect(find("nav").getAttribute("data-state")).toBe("expanded");
    });

    test("without collapsible there is no fold button", async () => {
        const { find } = await mount((h) => (h.collapsible = false));
        expect(find("button")).toBeNull();
    });

    test("compact: a link reveals its label on focus and Escape hides it", async () => {
        const { find, shown, settle } = await mount((h) => h.expanded.set(false));
        const link = find<HTMLAnchorElement>('a[href="/reports"]');
        expect(link.target).toBe("_blank");
        link.focus();
        await settle();
        expect(shown()).toEqual(["Reports"]);
        link.dispatchEvent(
            new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
        );
        expect(shown()).toEqual([]);
    });
});
