import { describe, expect, test } from "vitest";
import { TestBed } from "@angular/core/testing";

import { DropdownMenu } from "./DropdownMenu";

describe("DropdownMenu", () => {
    test("renders the div root with the base class", () => {
        const fixture = TestBed.createComponent(DropdownMenu);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("div.dropdown-menu");
        expect(el).toBeTruthy();
    });

    test("appends the className input to the root class list", () => {
        const fixture = TestBed.createComponent(DropdownMenu);
        fixture.componentRef.setInput("className", "extra");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("div.dropdown-menu");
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

describe("DropdownMenu — roles and roving focus", () => {
    function create(inputs: Record<string, unknown> = {}) {
        const fixture = TestBed.createComponent(DropdownMenu);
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

describe("DropdownMenu — button and open state", () => {
    function create(open: boolean) {
        const fixture = TestBed.createComponent(DropdownMenu);
        fixture.componentRef.setInput("label", "Actions");
        fixture.componentRef.setInput("open", open);
        fixture.detectChanges();
        return {
            fixture,
            button: fixture.nativeElement.querySelector("button") as HTMLButtonElement,
        };
    }

    test("the button has aria-haspopup and aria-expanded tracking open", () => {
        const { fixture, button } = create(false);
        expect(button.getAttribute("aria-haspopup")).toBe("true");
        expect(button.getAttribute("aria-expanded")).toBe("false");
        expect(fixture.nativeElement.querySelector("[role='menu']").hidden).toBe(true);
        fixture.componentRef.setInput("open", true);
        fixture.detectChanges();
        expect(button.getAttribute("aria-expanded")).toBe("true");
    });

    test("clicking the button toggles open", () => {
        const { fixture, button } = create(false);
        button.click();
        fixture.detectChanges();
        expect(fixture.componentInstance.open()).toBe(true);
        button.click();
        fixture.detectChanges();
        expect(fixture.componentInstance.open()).toBe(false);
    });

    test("Escape inside the menu closes it", () => {
        const { fixture } = create(true);
        const menu = fixture.nativeElement.querySelector("[role='menu']") as HTMLElement;
        key(menu, "Escape");
        fixture.detectChanges();
        expect(fixture.componentInstance.open()).toBe(false);
    });

    test("subjectLabel is a non-interactive first part that names the menu", () => {
        const fixture = TestBed.createComponent(DropdownMenu);
        fixture.componentRef.setInput("label", "Actions");
        fixture.componentRef.setInput("subjectLabel", "Ada Lovelace, blood pressure 3 Nov");
        fixture.detectChanges();
        const menu = (fixture.nativeElement as HTMLElement).querySelector(
            "[role='menu']",
        ) as HTMLElement;
        const subject = menu.firstElementChild as HTMLElement;
        expect(subject.className).toBe("dropdown-menu-subject");
        expect(subject.getAttribute("role")).toBe("none");
        expect(menu.hasAttribute("aria-label")).toBe(false);
        expect(menu.getAttribute("aria-labelledby")).toBe(subject.id);
        expect(subject.textContent).toBe("Ada Lovelace, blood pressure 3 Nov");
    });
});

describe("DropdownMenu — closing puts focus back on the trigger (tasks.md P96-T35)", () => {
    function create() {
        const fixture = TestBed.createComponent(DropdownMenu);
        fixture.componentRef.setInput("label", "Actions");
        fixture.componentRef.setInput("open", true);
        fixture.detectChanges();
        const menu = fixture.nativeElement.querySelector("[role='menu']") as HTMLElement;
        menu.innerHTML = ITEMS;
        return {
            fixture,
            menu,
            trigger: fixture.nativeElement.querySelector(
                ".dropdown-menu-trigger",
            ) as HTMLButtonElement,
            items: [...menu.querySelectorAll<HTMLElement>("[role='menuitem']")],
        };
    }

    test("Escape on an item focuses the trigger", () => {
        const { fixture, trigger, items } = create();
        items[1].focus();
        key(items[1], "Escape");
        fixture.detectChanges();
        expect(fixture.componentInstance.open()).toBe(false);
        expect(document.activeElement).toBe(trigger);
    });

    test("Escape on the menu itself focuses the trigger", () => {
        const { trigger, menu } = create();
        menu.focus();
        key(menu, "Escape");
        expect(document.activeElement).toBe(trigger);
    });

    test("a chosen item focuses the trigger", () => {
        const { fixture, trigger, items } = create();
        items[2].focus();
        items[2].click();
        fixture.detectChanges();
        expect(fixture.componentInstance.open()).toBe(false);
        expect(document.activeElement).toBe(trigger);
    });

    test("focus an item's action moved elsewhere stays there", () => {
        const { items } = create();
        const elsewhere = document.createElement("button");
        document.body.append(elsewhere);
        items[0].addEventListener("click", () => elsewhere.focus());
        items[0].focus();
        items[0].click();
        expect(document.activeElement).toBe(elsewhere);
        elsewhere.remove();
    });
});
