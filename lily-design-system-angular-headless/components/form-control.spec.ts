// LilyFormControl: Lily's form controls with ReactiveFormsModule and FormsModule (tasks.md P96-T47).
import { describe, expect, test, vi } from "vitest";
import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { By } from "@angular/platform-browser";
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from "@angular/forms";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { LilyFormControl } from "./form-control";
import { ChatComposer } from "./ChatComposer";
import { CheckboxGroup } from "./CheckboxGroup";
import { CheckboxInput } from "./CheckboxInput";
import { MultiSelect } from "./MultiSelect";
import { PinInputDiv } from "./PinInputDiv";
import { DateField } from "./DateField";
import { Dial } from "./Dial";
import { Editable } from "./Editable";
import { Combobox } from "./Combobox";
import { NumericRatingScalePicker } from "./NumericRatingScalePicker";
import { RadioGroup } from "./RadioGroup";
import { RadioInput } from "./RadioInput";
import { Select } from "./Select";
import { MultiSelectWithExtras } from "./MultiSelectWithExtras";
import { ThemeSelect } from "./ThemeSelect";
import { SelectWithExtras } from "./SelectWithExtras";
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
            expect(
                provided.includes(tag) ||
                    tag.endsWith("radio-group") ||
                    tag === "lily-checkbox-group",
                tag,
            ).toBe(true);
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

describe("ChatComposer, Dial, Editable and CheckboxGroup (P96-T58)", () => {
    @Component({
        standalone: true,
        imports: [
            ReactiveFormsModule,
            LilyFormControl,
            ChatComposer,
            Dial,
            Editable,
            CheckboxGroup,
        ],
        template: `<form [formGroup]="form">
                <lily-dial label="Level" formControlName="level" />
                <lily-editable label="Title" name="title" formControlName="title" />
                <lily-checkbox-group label="Days" formControlName="days">
                    <label><input type="checkbox" value="mon" /> Monday</label>
                    <label><input type="checkbox" value="tue" /> Tuesday</label>
                </lily-checkbox-group>
                <button type="reset">Reset</button>
            </form>
            <form class="plain">
                <lily-editable label="Note" name="note" [formControl]="note" />
                <button type="reset">Reset note</button>
            </form>
            <lily-chat-composer
                label="Message"
                sendLabel="Send"
                stopLabel="Stop"
                [formControl]="message"
            />`,
    })
    class More {
        readonly form = new FormGroup({
            level: new FormControl(30),
            title: new FormControl("Draft"),
            days: new FormControl<string[]>(["tue"]),
        });
        readonly message = new FormControl("");
        readonly note = new FormControl("Keep");
    }

    async function setup() {
        const fixture = TestBed.createComponent(More);
        const settle = async () => {
            fixture.detectChanges();
            await fixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve));
            fixture.detectChanges();
        };
        await settle();
        const root = fixture.nativeElement as HTMLElement;
        const find = <T extends Element>(selector: string) => root.querySelector(selector) as T;
        const boxes = () => [...root.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')];
        return { fixture, ...fixture.componentInstance, root, find, boxes, settle };
    }

    test("the form's values show", async () => {
        const { find, boxes } = await setup();
        expect(find('[role="slider"]').getAttribute("aria-valuenow")).toBe("30");
        expect(find(".editable-button").textContent?.trim()).toBe("Draft");
        expect(boxes().map((box) => box.checked)).toEqual([false, true]);
    });

    test("what the person does reaches the form", async () => {
        const { form, message, find, boxes, settle } = await setup();
        find<HTMLElement>('[role="slider"]').dispatchEvent(
            new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }),
        );
        find<HTMLButtonElement>(".editable-button").click();
        await settle();
        const field = find<HTMLInputElement>(".editable-input");
        type(field, "Final");
        field.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
        boxes()[0].click();
        type(find<HTMLTextAreaElement>(".chat-composer-input"), "Hello");
        await settle();
        expect(form.value).toEqual({ level: 31, title: "Final", days: ["mon", "tue"] });
        expect(message.value).toBe("Hello");
        expect(form.dirty).toBe(true);
    });

    test("disable() holds through what each draws for itself, and enable() gives it back", async () => {
        const { form, message, find, boxes, settle } = await setup();
        form.disable();
        message.disable();
        message.setValue("Held");
        await settle();
        const dial = find<HTMLElement>('[role="slider"]');
        const send = () => find<HTMLButtonElement>(".chat-composer-button");
        expect(dial.getAttribute("aria-disabled")).toBe("true");
        expect(find<HTMLButtonElement>(".editable-button").disabled).toBe(true);
        expect(find<HTMLTextAreaElement>(".chat-composer-input").disabled).toBe(true);
        expect(send().disabled).toBe(true);
        expect(boxes().every((box) => box.matches(":disabled"))).toBe(true);
        message.setValue("");
        form.enable();
        message.enable();
        await settle();
        expect(dial.getAttribute("aria-disabled")).toBe(null);
        expect(find<HTMLButtonElement>(".editable-button").disabled).toBe(false);
        // Enabled again, an empty message still cannot be sent.
        expect(send().disabled).toBe(true);
    });

    test("an edit box made while the form control is disabled is disabled too", async () => {
        const { fixture, form, find, settle } = await setup();
        form.disable();
        await settle();
        fixture.debugElement.query(By.directive(Editable)).componentInstance.editing.set(true);
        await settle();
        expect(find<HTMLInputElement>(".editable-input").disabled).toBe(true);
    });

    test("a change of something else inside a group says nothing to the form", async () => {
        const { form, find, settle } = await setup();
        const other = document.createElement("input");
        find("lily-checkbox-group fieldset").append(other);
        other.value = "typed";
        other.dispatchEvent(new Event("change", { bubbles: true }));
        await settle();
        expect(form.value.days).toEqual(["tue"]);
    });

    test("a native reset leaves a value its form control holds alone", async () => {
        const { message, note, find, settle } = await setup();
        message.setValue("Unsent");
        await settle();
        find<HTMLFormElement>("form.plain").reset();
        find<HTMLFormElement>("form.chat-composer").reset();
        await settle();
        expect(note.value).toBe("Keep");
        expect(find("form.plain .editable-button").textContent?.trim()).toBe("Keep");
        expect(message.value).toBe("Unsent");
        expect(find<HTMLTextAreaElement>(".chat-composer-input").value).toBe("Unsent");
    });

    test("reset() clears, and a native reset does not bring the first values back", async () => {
        const { form, message, find, boxes, settle } = await setup();
        form.reset();
        message.reset();
        find<HTMLButtonElement>('button[type="reset"]').click();
        await settle();
        expect(boxes().map((box) => box.checked)).toEqual([false, false]);
        // The form holds null, as for any reset control; the components show it as empty.
        expect(form.value.title).toBeNull();
        expect(find(".editable-button").textContent?.trim()).toBe("");
        expect(form.dirty).toBe(false);
    });
});

test("reset() gives a list control an empty list, never null", async () => {
    @Component({
        standalone: true,
        imports: [ReactiveFormsModule, LilyFormControl, MultiSelect],
        template: `<lily-multi-select label="Days" [formControl]="days"><option value="mon">Monday</option></lily-multi-select>`,
    })
    class Days {
        readonly days = new FormControl(["mon"]);
    }
    const fixture = TestBed.createComponent(Days);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.componentInstance.days.reset();
    fixture.detectChanges();
    const select = fixture.debugElement.query(By.directive(MultiSelect));
    expect(select.componentInstance.value()).toEqual([]);
});

describe("controls that keep their own copy of the value (P96-T58)", () => {
    @Component({
        standalone: true,
        imports: [ReactiveFormsModule, LilyFormControl, PinInputDiv, DateField, SwitchButton],
        template: `<form class="plain">
            <lily-pin-input-div label="Code" name="code" [formControl]="code" />
            <lily-date-field label="Date" dayLabel="Day" monthLabel="Month" yearLabel="Year" [formControl]="date" />
            <lily-switch-button label="Alerts" name="alerts" [formControl]="alerts" />
        </form>`,
    })
    class Kept {
        readonly code = new FormControl("1234");
        readonly date = new FormControl("2026-03-04");
        readonly alerts = new FormControl(false);
    }

    async function setup() {
        const fixture = TestBed.createComponent(Kept);
        const settle = async () => {
            fixture.detectChanges();
            await fixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve));
            fixture.detectChanges();
        };
        await settle();
        const root = fixture.nativeElement as HTMLElement;
        const form = root.querySelector("form")!;
        const values = (selector: string) =>
            [...root.querySelectorAll<HTMLInputElement>(selector)].map((input) => input.value);
        const boxes = () => values('lily-pin-input-div input:not([type="hidden"])');
        const parts = () => values('lily-date-field input:not([type="hidden"])');
        return { ...fixture.componentInstance, root, form, boxes, parts, settle };
    }

    test("the form's value shows, at first and after setValue", async () => {
        const { code, boxes, parts, settle } = await setup();
        expect(boxes()).toEqual(["1", "2", "3", "4"]);
        expect(parts()).toEqual(["2026", "03", "04"]);
        code.setValue("98");
        await settle();
        expect(boxes()).toEqual(["9", "8", "", ""]);
        expect(code.value).toBe("98");
        code.reset();
        await settle();
        expect(boxes()).toEqual(["", "", "", ""]);
    });

    test("a native reset leaves what the form controls hold", async () => {
        const { code, date, form, boxes, parts, settle } = await setup();
        code.setValue("5678");
        date.setValue("2027-08-09");
        await settle();
        form.reset();
        await settle();
        expect(code.value).toBe("5678");
        expect(date.value).toBe("2027-08-09");
        expect(boxes()).toEqual(["5", "6", "7", "8"]);
        expect(parts()).toEqual(["2027", "08", "09"]);
    });

    test("a switch that is off sends nothing, enabled again too", async () => {
        const { alerts, form, settle } = await setup();
        expect(new FormData(form).has("alerts")).toBe(false);
        alerts.disable();
        await settle();
        alerts.enable();
        await settle();
        expect(new FormData(form).has("alerts")).toBe(false);
        alerts.setValue(true);
        await settle();
        expect(new FormData(form).get("alerts")).toBe("on");
        alerts.disable();
        await settle();
        expect(new FormData(form).has("alerts")).toBe(false);
    });
});

describe("what is disabled by its own markup stays disabled (P96-T58)", () => {
    @Component({
        standalone: true,
        imports: [ReactiveFormsModule, LilyFormControl, RadioGroup],
        template: `<lily-radio-group label="Plan" [formControl]="plan">
            <input type="radio" name="plan" value="free" />
            <input type="radio" name="plan" value="paid" disabled />
        </lily-radio-group>`,
    })
    class Own {
        readonly plan = new FormControl("free");
    }

    test("when the form control is attached, disabled and enabled again", async () => {
        const fixture = TestBed.createComponent(Own);
        const settle = async () => {
            fixture.detectChanges();
            await fixture.whenStable();
        };
        await settle();
        const radios = () =>
            [...(fixture.nativeElement as HTMLElement).querySelectorAll("input")].map(
                (radio) => radio.disabled,
            );
        expect(radios()).toEqual([false, true]);
        const { plan } = fixture.componentInstance;
        plan.disable();
        await settle();
        expect(radios()).toEqual([true, true]);
        plan.enable();
        await settle();
        expect(radios()).toEqual([false, true]);
    });
});

describe("choices that arrive after the form's value (P96-T58)", () => {
    @Component({
        standalone: true,
        imports: [ReactiveFormsModule, LilyFormControl, RadioGroup, CheckboxGroup],
        template: `<lily-radio-group label="Plan" [formControl]="plan">
                @for (option of options(); track option) {
                    <input type="radio" name="plan" [value]="option" />
                }
            </lily-radio-group>
            <lily-checkbox-group label="Extras" [formControl]="extras">
                @for (option of options(); track option) {
                    <input type="checkbox" [value]="option" />
                }
            </lily-checkbox-group>`,
    })
    class Late {
        readonly options = signal<string[]>([]);
        readonly plan = new FormControl("b");
        readonly extras = new FormControl<string[]>(["b"]);
    }

    async function setup() {
        const fixture = TestBed.createComponent(Late);
        const settle = async () => {
            fixture.detectChanges();
            await fixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve));
        };
        await settle();
        const inputs = (type: string) => [
            ...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLInputElement>(
                `input[type="${type}"]`,
            ),
        ];
        return { ...fixture.componentInstance, inputs, settle };
    }

    test("they are checked as the value says, and disabled while the control is", async () => {
        const { options, plan, extras, inputs, settle } = await setup();
        extras.disable();
        options.set(["a", "b"]);
        await settle();
        expect(inputs("radio").map((input) => input.checked)).toEqual([false, true]);
        expect(inputs("checkbox").map((input) => input.checked)).toEqual([false, true]);
        expect(inputs("checkbox").map((input) => input.disabled)).toEqual([true, true]);
        extras.enable();
        await settle();
        expect(inputs("checkbox").map((input) => input.disabled)).toEqual([false, false]);
        expect(plan.value).toBe("b");
    });

    test("what the person chose is kept when the choices change", async () => {
        const { options, inputs, settle } = await setup();
        options.set(["a", "b"]);
        await settle();
        inputs("radio")[0].click();
        inputs("checkbox")[0].click();
        options.set(["a", "b", "c"]);
        await settle();
        expect(inputs("radio").map((input) => input.checked)).toEqual([true, false, false]);
        expect(inputs("checkbox").map((input) => input.checked)).toEqual([true, true, false]);
    });
});

describe("options that arrive after the form's value (P96-T58)", () => {
    @Component({
        standalone: true,
        imports: [ReactiveFormsModule, LilyFormControl, Select, MultiSelect],
        template: `<lily-select label="Plan" [formControl]="plan">
                @for (option of options(); track option) {
                    <option [value]="option">{{ option }}</option>
                }
            </lily-select>
            <lily-multi-select label="Extras" [formControl]="extras">
                @for (option of options(); track option) {
                    <option [value]="option">{{ option }}</option>
                }
            </lily-multi-select>`,
    })
    class Late {
        readonly options = signal<string[]>([]);
        readonly plan = new FormControl("b");
        readonly extras = new FormControl<string[]>(["b", "c"]);
    }

    test("the select shows them selected as the value says", async () => {
        const fixture = TestBed.createComponent(Late);
        const settle = async () => {
            fixture.detectChanges();
            await fixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve));
        };
        await settle();
        const { options, plan, extras } = fixture.componentInstance;
        options.set(["a", "b", "c"]);
        await settle();
        const selected = () =>
            [...(fixture.nativeElement as HTMLElement).querySelectorAll("select")].map((select) =>
                [...select.selectedOptions].map((option) => option.value),
            );
        expect(selected()).toEqual([["b"], ["b", "c"]]);
        expect(plan.value).toBe("b");
        expect(extras.value).toEqual(["b", "c"]);
    });
});

describe("a select's options that arrive late, without a form (P96-T58)", () => {
    @Component({
        standalone: true,
        imports: [Select, SelectWithExtras, ThemeSelect, MultiSelectWithExtras],
        template: `<lily-select label="Plan" value="b">
                @for (option of options(); track option) {
                    <option [value]="option">{{ option }}</option>
                }
            </lily-select>
            <lily-select-with-extras label="Plan" value="b">
                @for (option of options(); track option) {
                    <option [value]="option">{{ option }}</option>
                }
            </lily-select-with-extras>
            <lily-theme-select label="Theme" value="b">
                @for (option of options(); track option) {
                    <option [value]="option">{{ option }}</option>
                }
            </lily-theme-select>
            <lily-multi-select-with-extras label="Extras" [value]="['b']">
                @for (option of options(); track option) {
                    <option [value]="option">{{ option }}</option>
                }
            </lily-multi-select-with-extras>
            <lily-select label="Default">
                @for (option of options(); track option) {
                    <option [value]="option">{{ option }}</option>
                }
            </lily-select>`,
    })
    class Late {
        readonly options = signal<string[]>([]);
    }

    test("each shows its value, and one with none shows the first, as a native select", async () => {
        const fixture = TestBed.createComponent(Late);
        const settle = async () => {
            fixture.detectChanges();
            await fixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve));
        };
        await settle();
        fixture.componentInstance.options.set(["a", "b"]);
        await settle();
        expect(
            [...(fixture.nativeElement as HTMLElement).querySelectorAll("select")].map(
                (select) => select.value,
            ),
        ).toEqual(["b", "b", "b", "b", "a"]);
    });
});

describe("where there is no MutationObserver, as on a server (P96-T58)", () => {
    @Component({
        standalone: true,
        imports: [ReactiveFormsModule, LilyFormControl, RadioGroup, Select],
        template: `<lily-radio-group label="Plan" [formControl]="plan">
                <input type="radio" name="plan" value="a" />
            </lily-radio-group>
            <lily-select label="Plan" value="a"><option value="a">a</option></lily-select>`,
    })
    class Server {
        readonly plan = new FormControl("a");
    }

    test("the controls still show their values", async () => {
        vi.stubGlobal("MutationObserver", undefined);
        try {
            const fixture = TestBed.createComponent(Server);
            fixture.detectChanges();
            await fixture.whenStable();
            const root = fixture.nativeElement as HTMLElement;
            expect(root.querySelector<HTMLInputElement>("input")!.checked).toBe(true);
            expect(root.querySelector("select")!.value).toBe("a");
            fixture.destroy();
        } finally {
            vi.unstubAllGlobals();
        }
    });
});
