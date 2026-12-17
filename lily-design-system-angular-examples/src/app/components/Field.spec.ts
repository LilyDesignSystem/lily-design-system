import { describe, expect, test } from "vitest";
import { Component, signal } from "@angular/core";
import { Combobox } from "./Combobox";
import { TestBed } from "@angular/core/testing";

import { EmailInput } from "./EmailInput";
import { Field } from "./Field";
import { TextInput } from "./TextInput";

// P38-T3: lily-field around a Lily input component labels the <input> inside it.
@Component({
    standalone: true,
    imports: [Field, EmailInput, TextInput],
    template: `
        <lily-field label="Email address" inputId="email">
            <lily-email-input id="email" label="Email address" />
        </lily-field>
        <lily-field label="Full name" inputId="name">
            <lily-text-input id="name" label="Full name" />
        </lily-field>
    `,
})
class FieldAroundInputs {}

function make(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(Field);
    for (const [key, value] of Object.entries({ label: "Name", ...inputs }))
        fixture.componentRef.setInput(key, value);
    fixture.detectChanges();
    return fixture;
}

describe("Field", () => {
    test("labels the <input> inside a Lily input component, with one element per id", () => {
        const fixture = TestBed.createComponent(FieldAroundInputs);
        fixture.detectChanges();
        const root: HTMLElement = fixture.nativeElement;
        for (const [id, text] of [
            ["email", "Email address"],
            ["name", "Full name"],
        ]) {
            const input = root.querySelector(`input#${id}`) as HTMLInputElement;
            expect(input).toBeTruthy();
            expect(input.labels).toHaveLength(1);
            expect(input.labels![0]!.textContent!.trim()).toBe(text);
            expect(root.querySelectorAll(`#${id}`)).toHaveLength(1);
        }
    });

    test("renders the root with the base class and the className input", () => {
        const el = make({ className: "extra" }).nativeElement.querySelector("div.field");
        expect(el).toBeTruthy();
        expect(el.classList.contains("extra")).toBe(true);
    });

    test("the label points at the control", () => {
        const root = make({ inputId: "name" }).nativeElement;
        expect(root.querySelector("label").getAttribute("for")).toBe("name");
        expect(root.querySelector("label").textContent.trim()).toBe("Name");
    });

    test("with no label, none is rendered", () => {
        expect(make({ label: "" }).nativeElement.querySelector("label")).toBeNull();
    });

    test("required marks it, with a hidden asterisk", () => {
        const root = make({ required: true }).nativeElement;
        expect(root.querySelector("div").getAttribute("data-required")).toBe("true");
        expect(root.querySelector("label span").getAttribute("aria-hidden")).toBe("true");
    });

    test("description and error, and only the error is an alert", () => {
        const root = make({ inputId: "n", description: "Help", error: "Bad" }).nativeElement;
        expect(root.querySelector("#n-desc").textContent).toBe("Help");
        expect(root.querySelector("#n-error").getAttribute("role")).toBe("alert");
        expect(root.querySelector("div.field").hasAttribute("role")).toBe(false);
    });
});

// P96-T46: the control takes only the id; Field links the description and the error itself, after none of the
// consumer's own ids are lost, and marks it aria-invalid while an error is shown.
@Component({
    standalone: true,
    imports: [Field, Combobox],
    template: `
        <lily-field label="Medicine" inputId="medicine" description="As on the label" [error]="error()">
            <input id="medicine" aria-describedby="counter" />
        </lily-field>
        <lily-field label="Person" inputId="person" description="Start typing" error="Choose a person">
            <lily-combobox inputId="person"><div role="option">Ana</div></lily-combobox>
        </lily-field>
    `,
})
class FieldAutoLink {
    readonly error = signal("Choose a medicine");
}

describe("Field links its words to the control it wraps (P96-T46)", () => {
    test("a native input: description and error first, the consumer's own id kept", async () => {
        const fixture = TestBed.createComponent(FieldAutoLink);
        fixture.detectChanges();
        await fixture.whenStable();
        const input = fixture.nativeElement.querySelector("#medicine") as HTMLInputElement;
        expect(input.getAttribute("aria-describedby")).toBe("medicine-desc medicine-error counter");
        expect(input.getAttribute("aria-invalid")).toBe("true");
        fixture.componentInstance.error.set("");
        fixture.detectChanges();
        await fixture.whenStable();
        expect(input.getAttribute("aria-describedby")).toBe("medicine-desc counter");
        expect(input.hasAttribute("aria-invalid")).toBe(false);
    });

    test("Combobox's inner input, by its inputId", async () => {
        const fixture = TestBed.createComponent(FieldAutoLink);
        fixture.detectChanges();
        await fixture.whenStable();
        const input = fixture.nativeElement.querySelector("#person") as HTMLInputElement;
        expect(input.getAttribute("role")).toBe("combobox");
        expect(input.getAttribute("aria-describedby")).toBe("person-desc person-error");
        expect(input.getAttribute("aria-invalid")).toBe("true");
    });
});
