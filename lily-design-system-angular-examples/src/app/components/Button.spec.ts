import { describe, expect, test } from "vitest";
import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";

import { Button } from "./Button";

describe("Button", () => {
    test("renders the button root with the base class", () => {
        const fixture = TestBed.createComponent(Button);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("button.button");
        expect(el).toBeTruthy();
    });

    test("appends the className input to the root class list", () => {
        const fixture = TestBed.createComponent(Button);
        fixture.componentRef.setInput("className", "extra");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("button.button");
        expect(el).toBeTruthy();
        expect(el.classList.contains("extra")).toBe(true);
    });

    test("is type=button and enabled by default, and not a toggle", () => {
        const fixture = TestBed.createComponent(Button);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("button");
        expect(el.getAttribute("type")).toBe("button");
        expect(el.disabled).toBe(false);
        expect(el.hasAttribute("aria-pressed")).toBe(false);
    });

    test("takes type, disabled and pressed", () => {
        const fixture = TestBed.createComponent(Button);
        fixture.componentRef.setInput("type", "submit");
        fixture.componentRef.setInput("disabled", true);
        fixture.componentRef.setInput("pressed", false);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("button");
        expect(el.getAttribute("type")).toBe("submit");
        expect(el.disabled).toBe(true);
        expect(el.getAttribute("aria-pressed")).toBe("false");
    });

    test("a pending button keeps focus and a consumer guard ignores a second click", () => {
        const fixture = TestBed.createComponent(Button);
        fixture.componentRef.setInput("ariaBusy", true);
        fixture.componentRef.setInput("ariaDisabled", true);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("button") as HTMLButtonElement;
        let pending = false;
        let starts = 0;
        el.addEventListener("click", () => {
            if (pending) return;
            pending = true;
            starts += 1;
        });

        el.focus();
        el.click();
        el.click();

        expect(el.disabled).toBe(false);
        expect(el.getAttribute("aria-busy")).toBe("true");
        expect(el.getAttribute("aria-disabled")).toBe("true");
        expect(document.activeElement).toBe(el);
        expect(starts).toBe(1);
    });

    // P96-T38: a theme's staff density (P96-T6) reads data-density on the <button> itself, not on <lily-button>.
    test("passes data-density through to the inner button", () => {
        @Component({
            standalone: true,
            imports: [Button],
            template: `<lily-button data-density="more">Save</lily-button><lily-button density="touch">Go</lily-button>`,
        })
        class Host {}
        const fixture = TestBed.createComponent(Host);
        fixture.detectChanges();
        const [save, go] = fixture.nativeElement.querySelectorAll(
            "button",
        ) as NodeListOf<HTMLButtonElement>;
        expect(save.getAttribute("data-density")).toBe("more");
        expect(go.getAttribute("data-density")).toBe("touch");
    });
});

@Component({
    standalone: true,
    imports: [Button],
    template: `<form (submit)="submits = submits + 1; $event.preventDefault()">
        <lily-button
            [type]="type()"
            [disabled]="disabled()"
            [disabledFocusable]="true"
            (click)="clicks = clicks + 1"
            >Publish</lily-button
        >
    </form>`,
})
class FocusableHost {
    disabled = signal(true);
    type = signal<"button" | "submit">("button");
    clicks = 0;
    submits = 0;
}

describe("Button — disabledFocusable (tasks.md P85-T15, P96-T35)", () => {
    function create(type: "button" | "submit" = "button") {
        const fixture = TestBed.createComponent(FocusableHost);
        fixture.componentInstance.type.set(type);
        fixture.detectChanges();
        return {
            fixture,
            button: fixture.nativeElement.querySelector("button") as HTMLButtonElement,
        };
    }

    test("stays focusable: aria-disabled, never the native disabled", () => {
        const { button } = create();
        expect(button.disabled).toBe(false);
        expect(button.getAttribute("aria-disabled")).toBe("true");
        button.focus();
        expect(document.activeElement).toBe(button);
    });

    test("a click does nothing: the host's (click) never hears it, and focus stays", () => {
        const { fixture, button } = create();
        button.focus();
        button.click();
        expect(fixture.componentInstance.clicks).toBe(0);
        expect(document.activeElement).toBe(button);
    });

    test("a submit button does not submit its form", () => {
        const { fixture, button } = create("submit");
        button.click();
        expect(fixture.componentInstance.submits).toBe(0);
    });

    test("it only modifies disabled: without disabled the button is ordinary", () => {
        const { fixture, button } = create();
        fixture.componentInstance.disabled.set(false);
        fixture.detectChanges();
        expect(button.hasAttribute("aria-disabled")).toBe(false);
        expect(button.disabled).toBe(false);
        button.click();
        expect(fixture.componentInstance.clicks).toBe(1);
    });
});
