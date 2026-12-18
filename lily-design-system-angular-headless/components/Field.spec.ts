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

@Component({
    standalone: true,
    imports: [Field],
    template: `<lily-field [label]="p().label" [inputId]="p().inputId ?? ''" [description]="p().description ?? ''"
        [error]="p().error ?? ''" [errorPrefix]="p().errorPrefix ?? ''" [errorPosition]="p().errorPosition ?? 'after'"
        [describedBy]="p().describedBy ?? ''" [required]="p().required ?? false" [requiredText]="p().requiredText ?? ''"
        [optionalText]="p().optionalText ?? ''" [as]="p().as ?? 'div'"><input id="em" /></lily-field>`,
})
class FieldHost {
    readonly p = signal<Record<string, any>>({ label: "" });
}

// tasks.md P86-T3 and P86-T10: the contract Svelte's Field set, the same in every catalog.
describe("Field follows Svelte's contract (P86-T3, P86-T10)", () => {
    const field = (props: Record<string, unknown>): Element => {
        const fixture = TestBed.createComponent(FieldHost);
        fixture.componentInstance.p.set(props);
        fixture.detectChanges();
        return fixture.nativeElement.querySelector(".field");
    };
    const order = (root: Element) => [...root.children].map((el) => el.className || el.localName);

    test("the error is static text the control names, not an alert, with its prefix", () => {
        const root = field({
            label: "Email",
            inputId: "em",
            description: "Hint",
            error: "Wrong",
            errorPrefix: "Error:",
            describedBy: "count",
        });
        expect(root.querySelector('[role="alert"], [aria-live]')).toBeNull();
        expect(root.querySelector("#em-error")!.textContent!.trim()).toBe("Error: Wrong");
        expect(root.querySelector(".field-error-prefix")!.textContent).toBe("Error:");
        expect(root.querySelector("input")!.getAttribute("aria-describedby")).toBe(
            "em-desc em-error count",
        );
        expect(root.getAttribute("data-invalid")).toBe("");
        expect(order(root)).toEqual(["field-label", "field-description", "input", "field-error"]);
    });

    test("errorPosition before puts the error between the hint and the control", () => {
        const root = field({
            label: "Email",
            inputId: "em",
            description: "Hint",
            error: "Wrong",
            errorPosition: "before",
        });
        expect(order(root)).toEqual(["field-label", "field-description", "field-error", "input"]);
    });

    test("required and optional are the consumer's words, read with the label; there is no asterisk", () => {
        const words = { requiredText: "(required)", optionalText: "(optional)" };
        const text = (props: Record<string, unknown>) =>
            field({ label: "Email", ...props })
                .querySelector(".field-label")!
                .textContent!.trim();
        expect(text({ required: true })).toBe("Email");
        expect(text({ required: true, ...words })).toBe("Email (required)");
        expect(text(words)).toBe("Email (optional)");
        expect(field({ label: "Email", required: true }).getAttribute("data-required")).toBe(
            "true",
        );
        expect(field({ label: "Email" }).hasAttribute("data-invalid")).toBe(false);
    });

    test('as="fieldset": named by its legend and described as a whole, not per control', () => {
        const root = field({
            label: "Date of birth",
            inputId: "dob",
            description: "Hint",
            error: "Wrong",
            as: "fieldset",
        });
        expect(root.localName).toBe("fieldset");
        expect(root.querySelector("legend.field-label")!.textContent!.trim()).toBe("Date of birth");
        expect(root.querySelector("label")).toBeNull();
        expect(root.getAttribute("aria-describedby")).toBe("dob-desc dob-error");
        expect(root.querySelector("input")!.hasAttribute("aria-describedby")).toBe(false);
    });
});
