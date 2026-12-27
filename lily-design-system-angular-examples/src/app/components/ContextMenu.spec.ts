import { describe, expect, test } from "vitest";
import { TestBed } from "@angular/core/testing";

import { ContextMenu } from "./ContextMenu";

describe("ContextMenu", () => {
    test("renders the div root with the base class", () => {
        const fixture = TestBed.createComponent(ContextMenu);
        fixture.componentRef.setInput("open", true);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("div.context-menu");
        expect(el).toBeTruthy();
    });

    test("appends the className input to the root class list", () => {
        const fixture = TestBed.createComponent(ContextMenu);
        fixture.componentRef.setInput("open", true);
        fixture.componentRef.setInput("className", "extra");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("div.context-menu");
        expect(el).toBeTruthy();
        expect(el.classList.contains("extra")).toBe(true);
    });
});

const ITEMS =
    '<button role="menuitem">One</button><button role="menuitem">Two</button><button role="menuitem">Three</button>';

function key(el: Element, k: string) {
    const event = new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true });
    el.dispatchEvent(event);
    return event;
}

describe("ContextMenu — roles and roving focus", () => {
    function create(inputs: Record<string, unknown> = {}) {
        const fixture = TestBed.createComponent(ContextMenu);
        for (const [k, v] of Object.entries({ label: "Actions", open: true, ...inputs }))
            fixture.componentRef.setInput(k, v);
        fixture.detectChanges();
        const menu = fixture.nativeElement.querySelector("[role='menu']") as HTMLElement;
        menu.innerHTML = ITEMS;
        const items = Array.from(menu.querySelectorAll<HTMLElement>("[role='menuitem']"));
        return { fixture, menu, items };
    }

    test("is a labelled role=menu", () => {
        const { menu } = create();
        expect(menu.getAttribute("role")).toBe("menu");
        expect(menu.getAttribute("aria-label")).toBe("Actions");
    });

    test("ArrowDown moves focus to the next item and wraps from the last to the first", () => {
        const { menu, items } = create();
        items[0].focus();
        expect(key(menu, "ArrowDown").defaultPrevented).toBe(true);
        expect(document.activeElement).toBe(items[1]);
        items[2].focus();
        key(menu, "ArrowDown");
        expect(document.activeElement).toBe(items[0]);
    });

    test("ArrowUp moves to the previous item and wraps from the first to the last", () => {
        const { menu, items } = create();
        items[1].focus();
        key(menu, "ArrowUp");
        expect(document.activeElement).toBe(items[0]);
        key(menu, "ArrowUp");
        expect(document.activeElement).toBe(items[2]);
    });

    test("Home and End jump to the first and last item", () => {
        const { menu, items } = create();
        items[1].focus();
        key(menu, "End");
        expect(document.activeElement).toBe(items[2]);
        key(menu, "Home");
        expect(document.activeElement).toBe(items[0]);
    });

    test("other keys are not intercepted", () => {
        const { menu, items } = create();
        items[0].focus();
        expect(key(menu, "a").defaultPrevented).toBe(false);
        expect(document.activeElement).toBe(items[0]);
    });
});

describe("ContextMenu — open state", () => {
    test("is hidden while closed (a popover=auto element, hidden where the Popover API is missing)", () => {
        const fixture = TestBed.createComponent(ContextMenu);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector("[role='menu']").hidden).toBe(true);
    });

    test("Escape closes the menu (open becomes false)", () => {
        const fixture = TestBed.createComponent(ContextMenu);
        fixture.componentRef.setInput("open", true);
        fixture.detectChanges();
        const menu = fixture.nativeElement.querySelector("[role='menu']") as HTMLElement;
        expect(key(menu, "Escape").defaultPrevented).toBe(true);
        fixture.detectChanges();
        expect(fixture.componentInstance.open()).toBe(false);
        expect(fixture.nativeElement.querySelector("[role='menu']").hidden).toBe(true);
    });

    test("subjectLabel is a non-interactive first part that names the menu", () => {
        const fixture = TestBed.createComponent(ContextMenu);
        fixture.componentRef.setInput("label", "Actions");
        fixture.componentRef.setInput("subjectLabel", "Ada Lovelace, blood pressure 3 Nov");
        fixture.detectChanges();
        const menu = (fixture.nativeElement as HTMLElement).querySelector(
            "[role='menu']",
        ) as HTMLElement;
        const subject = menu.firstElementChild as HTMLElement;
        expect(subject.className).toBe("context-menu-subject");
        expect(subject.getAttribute("role")).toBe("none");
        expect(menu.hasAttribute("aria-label")).toBe(false);
        expect(menu.getAttribute("aria-labelledby")).toBe(subject.id);
        expect(subject.textContent).toBe("Ada Lovelace, blood pressure 3 Nov");
    });
});

// With every item disabled the menu takes focus, so it is heard and Escape reaches it (tasks.md P85-T17).
describe("ContextMenu with nothing to use", () => {
    test("focuses the menu itself", async () => {
        const fixture = TestBed.createComponent(ContextMenu);
        fixture.componentRef.setInput("label", "Actions");
        fixture.detectChanges();
        document.body.appendChild(fixture.nativeElement);
        const menu = fixture.nativeElement.querySelector("[role='menu']") as HTMLElement;
        menu.innerHTML = '<button role="menuitem" tabindex="-1" aria-disabled="true">No</button>';
        fixture.componentRef.setInput("open", true);
        fixture.detectChanges();
        await fixture.whenStable();
        expect(document.activeElement).toBe(menu);
        fixture.nativeElement.remove();
    });
});
