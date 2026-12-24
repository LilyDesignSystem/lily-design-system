import { describe, expect, test } from "vitest";
import { Component, signal } from "@angular/core";
import { FormControl, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { LilyFormControl } from "./form-control";
import { TestBed } from "@angular/core/testing";

import { TextInputWithSearch } from "./TextInputWithSearch";

function make(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(TextInputWithSearch);
    for (const [key, value] of Object.entries({
        label: "Site",
        inputLabel: "Terms",
        searchLabel: "Search",
        ...inputs,
    }))
        fixture.componentRef.setInput(key, value);
    fixture.detectChanges();
    return fixture;
}

const type = (el: HTMLInputElement | HTMLTextAreaElement, value: string) => {
    el.value = value;
    el.dispatchEvent(new Event("input"));
};

describe("TextInputWithSearch", () => {
    test("renders the root with the base class and the className input", () => {
        const el = make({ className: "extra" }).nativeElement.querySelector(
            "div.text-input-with-search",
        );
        expect(el).toBeTruthy();
        expect(el.classList.contains("extra")).toBe(true);
    });

    test("is a named search landmark with a field and a button", () => {
        const root = make().nativeElement;
        expect(root.querySelector("div").getAttribute("role")).toBe("search");
        expect(root.querySelector("div").getAttribute("aria-label")).toBe("Site");
        expect(root.querySelector("input").getAttribute("aria-label")).toBe("Terms");
        expect(root.querySelector("button").textContent.trim()).toBe("Search");
    });

    test("the button and Enter search with the value", () => {
        const fixture = make();
        const seen: string[] = [];
        fixture.componentInstance.search.subscribe((value: string) => seen.push(value));
        const field = fixture.nativeElement.querySelector("input");
        type(field, "lily");
        fixture.nativeElement.querySelector("button").click();
        const enter = new KeyboardEvent("keydown", {
            key: "Enter",
            cancelable: true,
            bubbles: true,
        });
        field.dispatchEvent(enter);
        expect(enter.defaultPrevented).toBe(true);
        expect(seen).toEqual(["lily", "lily"]);
    });

    test("Enter confirming an IME composition does nothing", () => {
        const fixture = make();
        let searches = 0;
        fixture.componentInstance.search.subscribe(() => searches++);
        const enter = new KeyboardEvent("keydown", {
            key: "Enter",
            cancelable: true,
            isComposing: true,
        });
        fixture.nativeElement.querySelector("input").dispatchEvent(enter);
        expect(enter.defaultPrevented).toBe(false);
        expect(searches).toBe(0);
    });

    test("disabled reaches both controls", () => {
        const root = make({ disabled: true }).nativeElement;
        expect(root.querySelector("input").disabled).toBe(true);
        expect(root.querySelector("button").disabled).toBe(true);
    });
});

test("Enter and click validate the live query and leave cancelled or composing actions alone", () => {
    const searches: string[] = [];
    const search = (value: string) => {
        searches.push(value);
    };
    const fixture = make({ required: true, searchLabel: "Find" });
    const container: HTMLElement = fixture.nativeElement;
    fixture.componentInstance.search.subscribe(search);
    const input = container.querySelector("input")!;
    const button = container.querySelector("button")!;
    expect(input.getAttribute("aria-label")).toBe("Terms");
    expect(button.getAttribute("aria-label")).toBe("Find");
    const enter = (init: KeyboardEventInit = {}) =>
        input.dispatchEvent(
            new KeyboardEvent("keydown", {
                key: "Enter",
                bubbles: true,
                cancelable: true,
                ...init,
            }),
        );
    let invalid = 0;
    input.addEventListener("invalid", () => invalid++);
    expect(enter()).toBe(false);
    button.click();
    expect(invalid).toBe(2);
    input.value = "  東京  ";
    expect(enter({ isComposing: true })).toBe(true);
    expect(enter({ keyCode: 229 })).toBe(true);
    input.addEventListener("keydown", (e) => e.preventDefault(), { once: true, capture: true });
    button.addEventListener("click", (e) => e.preventDefault(), { once: true, capture: true });
    enter();
    button.click();
    expect(searches).toEqual([]);
    expect(enter()).toBe(false);
    input.value = "إبرة";
    button.click();
    expect(searches).toEqual(["  東京  ", "إبرة"]);
});

@Component({
    standalone: true,
    imports: [TextInputWithSearch],
    template: `<form><lily-text-input-with-search label="Site" inputLabel="Terms" searchLabel="Search" [required]="true"
        [(value)]="query" (search)="queries.push($event)" /></form>`,
})
class SearchHost {
    readonly query = signal("  東京  ");
    readonly queries: string[] = [];
}

@Component({
    standalone: true,
    imports: [ReactiveFormsModule, LilyFormControl, TextInputWithSearch],
    template: `<form [formGroup]="form">
        <lily-text-input-with-search label="First" inputLabel="First" searchLabel="Find" [required]="true" formControlName="first" (search)="queries.push($event)" />
        <lily-text-input-with-search label="Second" inputLabel="Second" searchLabel="Find" [required]="true" formControlName="second" (search)="queries.push($event)" />
    </form>`,
})
class ManagedSearchHost {
    readonly form = new FormGroup({
        first: new FormControl("Old"),
        second: new FormControl("Original", { nonNullable: true }),
    });
    readonly queries: string[] = [];
}

test("immediate searches respect nullable and nonnullable form defaults and validation", async () => {
    const fixture = TestBed.createComponent(ManagedSearchHost);
    fixture.detectChanges();
    const host = fixture.componentInstance;
    const form: HTMLFormElement = fixture.nativeElement.querySelector("form");
    const [first, second] = form.querySelectorAll("input");
    type(first, "Edited");
    type(second, "Discarded");
    fixture.detectChanges();
    form.reset();
    let invalid = 0;
    first.addEventListener("invalid", () => invalid++);
    for (const field of [first, second]) {
        expect(
            field.dispatchEvent(
                new KeyboardEvent("keydown", { key: "Enter", cancelable: true, bubbles: true }),
            ),
        ).toBe(false);
        field.nextElementSibling!.dispatchEvent(
            new MouseEvent("click", { bubbles: true, cancelable: true }),
        );
    }
    await new Promise((resolve) => setTimeout(resolve, 5));
    fixture.detectChanges();
    expect(host.queries).toEqual(["Original", "Original"]);
    expect(invalid).toBe(2);
    expect(host.form.value).toEqual({ first: null, second: "Original" });
    expect(host.form.pristine).toBe(true);
    expect(first.value).toBe("");
    expect(second.value).toBe("Original");
});

test.each(["Enter", "button"])(
    "a same-task %s search after reset validates the original query",
    async (trigger) => {
        const fixture = TestBed.createComponent(SearchHost);
        fixture.detectChanges();
        const form: HTMLFormElement = fixture.nativeElement.querySelector("form");
        const { queries } = fixture.componentInstance;
        const input = form.querySelector("input")!;
        const search = () => {
            if (trigger === "button") form.querySelector("button")!.click();
            else
                expect(
                    input.dispatchEvent(
                        new KeyboardEvent("keydown", {
                            key: "Enter",
                            bubbles: true,
                            cancelable: true,
                        }),
                    ),
                ).toBe(false);
        };
        const edit = (value: string) => {
            input.value = value;
            input.dispatchEvent(new Event("input", { bubbles: true }));
        };
        edit("Discarded");
        form.reset();
        search();
        expect(queries).toEqual(["  東京  "]);
        edit("Keep");
        form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
        form.reset();
        search();
        form.reset();
        edit("إبرة");
        await new Promise((resolve) => setTimeout(resolve, 5));
        search();
        expect(input.value).toBe("إبرة");
        expect(queries).toEqual(["  東京  ", "Keep", "إبرة"]);
    },
);
