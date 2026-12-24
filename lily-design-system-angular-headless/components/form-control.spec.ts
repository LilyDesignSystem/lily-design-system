// LilyFormControl: Lily's form controls with ReactiveFormsModule and FormsModule (tasks.md P96-T47).
import { describe, expect, test } from "vitest";
import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { By } from "@angular/platform-browser";
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from "@angular/forms";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { LilyFormControl } from "./form-control";
import { CheckboxInput } from "./CheckboxInput";
import { Combobox } from "./Combobox";
import { NumericRatingScalePicker } from "./NumericRatingScalePicker";
import { RadioGroup } from "./RadioGroup";
import { RadioInput } from "./RadioInput";
import { Select } from "./Select";
import { Slider } from "./Slider";
import { WheelPicker } from "./WheelPicker";
import { SwitchButton } from "./SwitchButton";
import { TextAreaInput } from "./TextAreaInput";
import { TextInput } from "./TextInput";

function type(el: HTMLInputElement | HTMLTextAreaElement, value: string): void {
    el.value = value;
    el.dispatchEvent(new Event("input", { bubbles: true }));
}

@Component({
    standalone: true,
    imports: [
        ReactiveFormsModule,
        LilyFormControl,
        TextInput,
        CheckboxInput,
        SwitchButton,
        Slider,
        Combobox,
        RadioGroup,
    ],
    template: `<form [formGroup]="form">
        <lily-text-input label="Name" formControlName="name" />
        <lily-checkbox-input label="Agree" formControlName="agree" />
        <lily-switch-button label="Alerts" formControlName="alerts" />
        <lily-slider label="Volume" formControlName="volume" />
        <lily-combobox label="Town" formControlName="town" />
        <lily-radio-group label="Contact" formControlName="contact">
            <label><input type="radio" name="contact" value="post" /> Post</label>
            <label><input type="radio" name="contact" value="phone" /> Phone</label>
        </lily-radio-group>
        <button type="button" class="outside">Outside</button>
    </form>`,
})
class Reactive {
    readonly form = new FormGroup({
        name: new FormControl("Ada"),
        agree: new FormControl(true),
        alerts: new FormControl(false),
        volume: new FormControl(30),
        town: new FormControl("Cardiff"),
        contact: new FormControl("phone"),
    });
}

@Component({
    standalone: true,
    imports: [ReactiveFormsModule, LilyFormControl, SwitchButton],
    template: `<form [formGroup]="form">
        <lily-switch-button label="Alerts" name="alerts" formControlName="alerts" />
        <lily-switch-button label="Messages" name="messages" formControlName="messages" />
    </form>`,
})
class ManagedSwitches {
    readonly form = new FormGroup({
        alerts: new FormControl(true),
        messages: new FormControl(true, { nonNullable: true }),
    });
}

test.each([false, true])(
    "named switches follow Angular defaults on reset (immediate click %s)",
    async (click) => {
        const fixture = TestBed.createComponent(ManagedSwitches);
        fixture.detectChanges();
        const group = fixture.componentInstance.form;
        const form: HTMLFormElement = fixture.nativeElement.querySelector("form");
        const buttons = form.querySelectorAll("button");
        for (const button of buttons) button.click();
        fixture.detectChanges();
        form.reset();
        if (click) for (const button of buttons) button.click();
        await new Promise((resolve) => setTimeout(resolve, 5));
        fixture.detectChanges();
        expect(group.value).toEqual(
            click ? { alerts: true, messages: false } : { alerts: null, messages: true },
        );
        expect(group.pristine).toBe(!click);
        expect([...new FormData(form).keys()]).toEqual([click ? "alerts" : "messages"]);
    },
);

@Component({
    standalone: true,
    imports: [ReactiveFormsModule, LilyFormControl, WheelPicker],
    template: `<form [formGroup]="form">
        <lily-wheel-picker label="Month" [options]="months" name="month" formControlName="month" />
        <lily-wheel-picker label="Next" [options]="months" name="next" formControlName="next" />
    </form>`,
})
class ManagedWheels {
    readonly months = ["January", "February", "March"].map((label) => ({ value: label, label }));
    readonly form = new FormGroup({
        month: new FormControl("February"),
        next: new FormControl("February", { nonNullable: true }),
    });
}

test.each(["ArrowDown", "x"])(
    "wheel %s immediately after reset follows each Angular default",
    async (key) => {
        const fixture = TestBed.createComponent(ManagedWheels);
        fixture.detectChanges();
        const group = fixture.componentInstance.form;
        const form: HTMLFormElement = fixture.nativeElement.querySelector("form");
        const move = (key: string) => {
            for (const list of form.querySelectorAll('[role="listbox"]'))
                list.dispatchEvent(
                    new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
                );
        };
        move("Home");
        fixture.detectChanges();
        form.reset();
        move(key);
        await new Promise((resolve) => setTimeout(resolve, 5));
        fixture.detectChanges();
        const moved = key === "ArrowDown";
        expect(group.value).toEqual(
            moved ? { month: "January", next: "March" } : { month: null, next: "February" },
        );
        expect(group.pristine).toBe(!moved);
        expect([...new FormData(form).values()]).toEqual(
            moved ? ["January", "March"] : ["", "February"],
        );
    },
);

async function reactive() {
    const fixture = TestBed.createComponent(Reactive);
    fixture.detectChanges();
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const q = <T extends Element>(selector: string) => root.querySelector(selector) as unknown as T;
    return { fixture, form: fixture.componentInstance.form, root, q };
}

describe("LilyFormControl with ReactiveFormsModule", () => {
    test("writeValue puts the form's values into the controls", async () => {
        const { q } = await reactive();
        expect(q<HTMLInputElement>("input.text-input").value).toBe("Ada");
        expect(q<HTMLInputElement>("input.checkbox-input").checked).toBe(true);
        expect(q<HTMLButtonElement>("button.switch-button").getAttribute("aria-checked")).toBe(
            "false",
        );
        expect(q<HTMLInputElement>("input.slider").value).toBe("30");
        expect(q<HTMLInputElement>('input[role="combobox"]').value).toBe("Cardiff");
        expect(q<HTMLInputElement>('input[value="phone"]').checked).toBe(true);
        expect(q<HTMLInputElement>('input[value="post"]').checked).toBe(false);
    });

    test("what the person enters reaches the form and marks it dirty", async () => {
        const { fixture, form, q } = await reactive();
        type(q<HTMLInputElement>("input.text-input"), "Grace");
        q<HTMLInputElement>("input.checkbox-input").click();
        q<HTMLButtonElement>("button.switch-button").click();
        type(q<HTMLInputElement>("input.slider"), "70");
        type(q<HTMLInputElement>('input[role="combobox"]'), "Swansea");
        q<HTMLInputElement>('input[value="post"]').click();
        fixture.detectChanges();
        expect(form.value).toEqual({
            name: "Grace",
            agree: false,
            alerts: true,
            volume: 70,
            town: "Swansea",
            contact: "post",
        });
        expect(form.controls.name.dirty).toBe(true);
    });

    test("setValue from code renders and is not reported back as a change by the person", async () => {
        const { fixture, form, q } = await reactive();
        form.controls.name.setValue("Grace");
        form.controls.alerts.setValue(true);
        form.controls.contact.setValue("post");
        fixture.detectChanges();
        expect(q<HTMLInputElement>("input.text-input").value).toBe("Grace");
        expect(q<HTMLButtonElement>("button.switch-button").getAttribute("aria-checked")).toBe(
            "true",
        );
        expect(q<HTMLInputElement>('input[value="post"]').checked).toBe(true);
        expect(form.dirty).toBe(false);
    });

    test("touched when focus leaves the control, not when it moves inside it", async () => {
        const { form, q } = await reactive();
        const field = q<HTMLInputElement>("input.text-input");
        const outside = q<HTMLButtonElement>("button.outside");
        field.dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: outside }));
        expect(form.controls.name.touched).toBe(true);

        const [post, phone] = Array.from(
            q<HTMLElement>("lily-radio-group").querySelectorAll<HTMLInputElement>("input"),
        );
        post.dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: phone }));
        expect(form.controls.contact.touched).toBe(false);
        phone.dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: null }));
        expect(form.controls.contact.touched).toBe(true);
    });

    test("disable() and enable() reach the native controls", async () => {
        const { fixture, form, q } = await reactive();
        form.disable();
        fixture.detectChanges();
        expect(q<HTMLInputElement>("input.text-input").disabled).toBe(true);
        expect(q<HTMLButtonElement>("button.switch-button").disabled).toBe(true);
        expect(q<HTMLInputElement>('input[role="combobox"]').disabled).toBe(true);
        expect(q<HTMLFieldSetElement>("fieldset.radio-group").disabled).toBe(true);
        form.enable();
        fixture.detectChanges();
        expect(q<HTMLInputElement>("input.text-input").disabled).toBe(false);
        expect(q<HTMLButtonElement>("button.switch-button").disabled).toBe(false);
    });

    test("a native reset leaves the form pristine and does not replay initial values over null", async () => {
        const { fixture, form, q } = await reactive();
        type(q<HTMLInputElement>("input.text-input"), "Grace");
        q<HTMLInputElement>("input.checkbox-input").click();
        type(q<HTMLInputElement>('input[role="combobox"]'), "Swansea");
        fixture.detectChanges();
        q<HTMLFormElement>("form").reset();
        await new Promise((resolve) => setTimeout(resolve, 5));
        fixture.detectChanges();
        expect(form.value).toEqual({
            name: null,
            agree: null,
            alerts: null,
            volume: null,
            town: null,
            contact: null,
        });
        expect(form.pristine).toBe(true);
        expect(q<HTMLInputElement>("input.text-input").value).toBe("");
        expect(q<HTMLInputElement>("input.checkbox-input").checked).toBe(false);
        expect(q<HTMLInputElement>('input[role="combobox"]').value).toBe("");
    });

    test("reset() clears to the model's empty value, never null", async () => {
        const { fixture, form, q } = await reactive();
        form.reset();
        fixture.detectChanges();
        expect(fixture.debugElement.query(By.directive(TextInput)).componentInstance.value()).toBe(
            "",
        );
        expect(
            fixture.debugElement.query(By.directive(CheckboxInput)).componentInstance.checked(),
        ).toBe(false);
        expect(q<HTMLInputElement>("input.text-input").value).toBe("");
        expect(q<HTMLInputElement>("input.checkbox-input").checked).toBe(false);
        expect(q<HTMLInputElement>('input[value="phone"]').checked).toBe(false);
    });

    test("a group of RadioInput components, whose own [checked] renders after writeValue, shows the form's value", async () => {
        @Component({
            standalone: true,
            imports: [ReactiveFormsModule, LilyFormControl, RadioGroup, RadioInput],
            template: `<lily-radio-group label="Size" [formControl]="control">
                <lily-radio-input label="Small" name="size" value="small" />
                <lily-radio-input label="Large" name="size" value="large" />
            </lily-radio-group>`,
        })
        class Radios {
            readonly control = new FormControl("large");
        }
        const fixture = TestBed.createComponent(Radios);
        fixture.detectChanges();
        await fixture.whenStable();
        const [small, large] = Array.from(
            fixture.nativeElement.querySelectorAll(
                'input[type="radio"]',
            ) as NodeListOf<HTMLInputElement>,
        );
        expect(large.checked).toBe(true);
        small.click();
        expect(fixture.componentInstance.control.value).toBe("small");
    });

    test("a control disabled before its first render starts disabled", async () => {
        @Component({
            standalone: true,
            imports: [ReactiveFormsModule, LilyFormControl, TextInput],
            template: `<lily-text-input label="Name" [formControl]="control" />`,
        })
        class Disabled {
            readonly control = new FormControl({ value: "Ada", disabled: true });
        }
        const fixture = TestBed.createComponent(Disabled);
        fixture.detectChanges();
        await fixture.whenStable();
        const field = fixture.nativeElement.querySelector("input.text-input") as HTMLInputElement;
        expect(field.value).toBe("Ada");
        expect(field.disabled).toBe(true);
    });
});

@Component({
    standalone: true,
    imports: [FormsModule, LilyFormControl, TextAreaInput, Select],
    template: `<lily-text-area-input label="Notes" [(ngModel)]="notes" />
        <lily-select label="Ward" [(ngModel)]="ward">
            <option value="a">A</option>
            <option value="b">B</option>
        </lily-select>`,
})
class Template {
    readonly notes = signal("First note");
    readonly ward = signal("b");
}

describe("LilyFormControl with FormsModule", () => {
    test("ngModel binds both ways", async () => {
        const fixture = TestBed.createComponent(Template);
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
        const root: HTMLElement = fixture.nativeElement;
        const notes = root.querySelector("textarea.text-area-input") as HTMLTextAreaElement;
        const ward = root.querySelector("select.select") as HTMLSelectElement;
        expect(notes.value).toBe("First note");
        expect(ward.value).toBe("b");

        type(notes, "Second note");
        ward.value = "a";
        ward.dispatchEvent(new Event("change", { bubbles: true }));
        fixture.detectChanges();
        expect(fixture.componentInstance.notes()).toBe("Second note");
        expect(fixture.componentInstance.ward()).toBe("a");
    });
});

describe("LilyFormControl's selector", () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const selector = readFileSync(join(here, "form-control.ts"), "utf8");
    const providers = readdirSync(here)
        .filter((name) => /^[A-Z]\w*\.ts$/.test(name))
        .filter((name) => readFileSync(join(here, name), "utf8").includes("provideFormValue("));

    test("names every control that provides a form value, for all three directives", () => {
        expect(providers.length).toBeGreaterThan(40);
        for (const name of providers) {
            const tag = /selector: "([^"]+)"/.exec(readFileSync(join(here, name), "utf8"))![1];
            for (const attribute of ["formControlName", "formControl", "ngModel"])
                expect(selector, name).toContain(`${tag}[${attribute}]`);
        }
    });

    test("names only controls that provide a form value, or radio groups", () => {
        const tags = [...selector.matchAll(/(lily-[a-z-]+)\[formControlName\]/g)].map((m) => m[1]);
        const provided = providers.map(
            (name) => /selector: "([^"]+)"/.exec(readFileSync(join(here, name), "utf8"))![1],
        );
        for (const tag of tags)
            expect(provided.includes(tag) || tag.endsWith("radio-group"), tag).toBe(true);
    });
});

test("a native form reset respects nullable and nonnullable rating controls", async () => {
    @Component({
        standalone: true,
        imports: [ReactiveFormsModule, LilyFormControl, NumericRatingScalePicker],
        template: `<form [formGroup]="form"><lily-numeric-rating-scale-picker label="First" name="first" formControlName="first" /><lily-numeric-rating-scale-picker label="Second" name="second" formControlName="second" /></form>`,
    })
    class Ratings {
        readonly form = new FormGroup({
            first: new FormControl("2"),
            second: new FormControl("3", { nonNullable: true }),
        });
    }
    const fixture = TestBed.createComponent(Ratings);
    fixture.detectChanges();
    const form = fixture.nativeElement.querySelector("form") as HTMLFormElement;
    form.querySelector<HTMLInputElement>('input[name=first][value="1"]')!.click();
    form.querySelector<HTMLInputElement>('input[name=second][value="5"]')!.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.form.value).toEqual({ first: "1", second: "5" });
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 0));
    fixture.detectChanges();
    expect(fixture.componentInstance.form.value).toEqual({ first: null, second: "3" });
    expect(Object.fromEntries(new FormData(form))).toEqual({ second: "3" });
});
