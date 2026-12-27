import { describe, expect, test } from "vitest";
import { TestBed } from "@angular/core/testing";

import { SearchInput } from "./SearchInput";

describe("SearchInput", () => {
    test("renders the input root with the base class", () => {
        const fixture = TestBed.createComponent(SearchInput);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("input.search-input");
        expect(el).toBeTruthy();
    });

    test("appends the className input to the root class list", () => {
        const fixture = TestBed.createComponent(SearchInput);
        fixture.componentRef.setInput("className", "extra");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("input.search-input");
        expect(el).toBeTruthy();
        expect(el.classList.contains("extra")).toBe(true);
    });

    // Guards the canonical type from components/{slug}/AGENTS.md — every
    // typed input in this library once rendered type="text" (fixed
    // 2026-08-26), and nothing asserted otherwise.
    test('renders the canonical input type "search"', () => {
        const fixture = TestBed.createComponent(SearchInput);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("input.search-input");
        expect(el.getAttribute("type")).toBe("search");
    });

    // Escape in a search field (tasks.md P96-T60), as in the Svelte and React catalogs. Firefox does not clear one itself,
    // and without stopping there the Escape also closes a dialog around the field.
    test("Escape clears text that is there, fires input and stops there; on an empty field it passes through", async () => {
        const fixture = TestBed.createComponent(SearchInput);
        fixture.componentRef.setInput("label", "Search");
        document.body.appendChild(fixture.nativeElement);
        fixture.detectChanges();
        const input = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(
            "input",
        )!;
        const outer = input.closest<HTMLElement>("[data-outer]") ?? input.parentElement!;
        let inputs = 0;
        let parentSaw = 0;
        input.addEventListener("input", () => (inputs += 1));
        outer.addEventListener("keydown", () => (parentSaw += 1));
        input.value = "ward";
        input.dispatchEvent(new Event("input", { bubbles: true }));
        const escape = () => {
            const event = new KeyboardEvent("keydown", {
                key: "Escape",
                bubbles: true,
                cancelable: true,
            });
            input.dispatchEvent(event);
            return event;
        };
        const first = escape();
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe("");
        expect(input.value).toBe("");
        expect(inputs).toBe(2);
        expect(first.defaultPrevented).toBe(true);
        expect(parentSaw).toBe(0);
        expect(escape().defaultPrevented).toBe(false);
        expect(parentSaw).toBe(1);
    });

    test("Escape leaves a read-only field, and one the consumer has already handled, as it is", async () => {
        const fixture = TestBed.createComponent(SearchInput);
        fixture.componentRef.setInput("label", "Search");
        document.body.appendChild(fixture.nativeElement);
        fixture.detectChanges();
        const input = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(
            "input",
        )!;
        const press = () =>
            input.dispatchEvent(
                new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
            );
        input.value = "ward";
        input.readOnly = true;
        press();
        expect(input.value).toBe("ward");
        input.readOnly = false;
        input.parentElement!.addEventListener("keydown", (event) => event.preventDefault(), {
            capture: true,
        });
        press();
        expect(input.value).toBe("ward");
    });
});
