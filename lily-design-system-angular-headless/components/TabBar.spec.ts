import { describe, expect, test } from "vitest";
import { TestBed } from "@angular/core/testing";

import { TabBar } from "./TabBar";

describe("TabBar", () => {
    test("renders the div root with the base class", () => {
        const fixture = TestBed.createComponent(TabBar);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("div.tab-bar");
        expect(el).toBeTruthy();
    });

    test("appends the className input to the root class list", () => {
        const fixture = TestBed.createComponent(TabBar);
        fixture.componentRef.setInput("className", "extra");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("div.tab-bar");
        expect(el).toBeTruthy();
        expect(el.classList.contains("extra")).toBe(true);
    });
});

function key(el: Element, k: string) {
    const event = new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true });
    el.dispatchEvent(event);
    return event;
}

const ITEMS =
    '<button role="tab">One</button><button role="tab">Two</button><button role="tab">Three</button>';

describe("TabBar — role and roving focus", () => {
    function create() {
        const fixture = TestBed.createComponent(TabBar);
        fixture.componentRef.setInput("label", "Label");
        fixture.detectChanges();
        const root = fixture.nativeElement.querySelector("[role='tablist']") as HTMLElement;
        root.innerHTML = ITEMS;
        return { root, items: Array.from(root.querySelectorAll<HTMLElement>("[role='tab']")) };
    }

    test("has role=tablist and its label", () => {
        const { root } = create();
        expect(root.getAttribute("aria-label")).toBe("Label");
    });

    test("ArrowRight moves to the next item and wraps from the last to the first", () => {
        const { root, items } = create();
        items[0].focus();
        expect(key(document.activeElement!, "ArrowRight").defaultPrevented).toBe(true);
        expect(document.activeElement).toBe(items[1]);
        items[2].focus();
        key(document.activeElement!, "ArrowRight");
        expect(document.activeElement).toBe(items[0]);
    });

    test("ArrowLeft moves to the previous item and wraps from the first to the last", () => {
        const { root, items } = create();
        items[1].focus();
        key(document.activeElement!, "ArrowLeft");
        expect(document.activeElement).toBe(items[0]);
        key(document.activeElement!, "ArrowLeft");
        expect(document.activeElement).toBe(items[2]);
    });

    test("Home and End jump to the first and last item", () => {
        const { root, items } = create();
        items[1].focus();
        key(document.activeElement!, "End");
        expect(document.activeElement).toBe(items[2]);
        key(document.activeElement!, "Home");
        expect(document.activeElement).toBe(items[0]);
    });

    test("An unrelated key is not intercepted", () => {
        const { root, items } = create();
        items[0].focus();
        expect(key(document.activeElement!, "a").defaultPrevented).toBe(false);
        expect(document.activeElement).toBe(items[0]);
    });
});

describe("TabBar — the shared tabs keys (P50-T25)", () => {
    function create(o: { disabledMiddle?: boolean; rtl?: boolean; vertical?: boolean }) {
        const fixture = TestBed.createComponent(TabBar);
        fixture.componentRef.setInput("label", "Settings");
        if (o.vertical) fixture.componentRef.setInput("orientation", "vertical");
        if (o.rtl) (fixture.nativeElement as HTMLElement).style.direction = "rtl";
        document.body.appendChild(fixture.nativeElement);
        fixture.detectChanges();
        const root = fixture.nativeElement.querySelector("[role='tablist']") as HTMLElement;
        root.innerHTML = ITEMS;
        const items = Array.from(root.querySelectorAll<HTMLButtonElement>("[role='tab']"));
        if (o.disabledMiddle) items[1].disabled = true;
        return { root, items };
    }

    test("a disabled tab is passed over", () => {
        const { items } = create({ disabledMiddle: true });
        items[0].focus();
        key(items[0], "ArrowRight");
        expect(document.activeElement).toBe(items[2]);
    });

    test("right-to-left swaps the arrows", () => {
        const { items } = create({ rtl: true });
        items[0].focus();
        key(items[0], "ArrowLeft");
        expect(document.activeElement).toBe(items[1]);
        key(items[1], "ArrowRight");
        expect(document.activeElement).toBe(items[0]);
    });

    test("orientation vertical sets aria-orientation, and Up and Down move", () => {
        const { root, items } = create({ vertical: true });
        expect(root.getAttribute("aria-orientation")).toBe("vertical");
        items[0].focus();
        key(items[0], "ArrowRight");
        expect(document.activeElement).toBe(items[0]);
        key(items[0], "ArrowDown");
        expect(document.activeElement).toBe(items[1]);
        key(items[1], "ArrowUp");
        expect(document.activeElement).toBe(items[0]);
    });
});
