// LilyFormControl — the Angular forms adapter (ControlValueAccessor) for Lily's form controls (tasks.md P96-T47).
//
// Import it beside ReactiveFormsModule or FormsModule, and `formControlName`, `[formControl]` and `ngModel` work on
// the Lily controls listed in the selector below, with no attribute of its own:
//
//     imports: [ReactiveFormsModule, TextInput, LilyFormControl]
//     <lily-text-input label="Full name" formControlName="name" />
//
// - Value: a control that provides LILY_FORM_VALUE (form-value.ts) gives its own two-way model (`value`, `checked`
//   for CheckboxInput, SwitchButton and AccordionCheckbox, `pressed` for ToggleButton). writeValue sets the model;
//   every change the person makes reaches the form through the model's change event. A radio group has no model: its
//   value is the `value` of the checked radio inside it, read from the `change` event and written to the radios.
//   A checkbox group is the same with several: its value is the array of the checked boxes' `value`s.
// - Touched: when focus leaves the control as a whole (`focusout` to an element outside it), so moving between the
//   radios of a group or the boxes of a pin input does not count.
// - Disabled: setDisabledState sets `disabled` on every native control inside (input, select, textarea, button,
//   fieldset), now and again after the next render, since a form can disable a control before its view exists; enabling
//   undoes only that, so what is disabled in its own markup stays so. Disable
//   through the form control, not the component's `disabled` input, as Angular asks for its own accessors. A control
//   that provides LILY_FORM_DISABLED (Dial, Editable, ChatComposer) is told instead, and its template does the rest.
// - Null: `reset()` writes null; a string model gets "", an array model [] and a boolean model false, so a component
//   that measures its value (a character counter) never sees null.

import {
    afterNextRender,
    DestroyRef,
    Directive,
    ElementRef,
    forwardRef,
    inject,
    Injector,
} from "@angular/core";
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from "@angular/forms";
import { LILY_FORM_DISABLED, LILY_FORM_MANAGED, LILY_FORM_VALUE } from "./form-value";

const CONTROLS = "input, select, textarea, button, fieldset";

function empty(value: unknown, current: unknown): unknown {
    if (value !== null && value !== undefined)
        return typeof current === "boolean" ? Boolean(value) : value;
    if (typeof current === "string") return "";
    if (typeof current === "boolean") return false;
    if (Array.isArray(current)) return [];
    return value;
}

@Directive({
    selector: `
        lily-input[formControlName], lily-input[formControl], lily-input[ngModel],
        lily-text-input[formControlName], lily-text-input[formControl], lily-text-input[ngModel],
        lily-text-area-input[formControlName], lily-text-area-input[formControl], lily-text-area-input[ngModel],
        lily-text-area-input-with-character-counter[formControlName], lily-text-area-input-with-character-counter[formControl], lily-text-area-input-with-character-counter[ngModel],
        lily-text-input-with-search[formControlName], lily-text-input-with-search[formControl], lily-text-input-with-search[ngModel],
        lily-email-input[formControlName], lily-email-input[formControl], lily-email-input[ngModel],
        lily-password-input[formControlName], lily-password-input[formControl], lily-password-input[ngModel],
        lily-password-input-or-text-input-div[formControlName], lily-password-input-or-text-input-div[formControl], lily-password-input-or-text-input-div[ngModel],
        lily-search-input[formControlName], lily-search-input[formControl], lily-search-input[ngModel],
        lily-tel-input[formControlName], lily-tel-input[formControl], lily-tel-input[ngModel],
        lily-url-input[formControlName], lily-url-input[formControl], lily-url-input[ngModel],
        lily-number-input[formControlName], lily-number-input[formControl], lily-number-input[ngModel],
        lily-date-input[formControlName], lily-date-input[formControl], lily-date-input[ngModel],
        lily-date-time-local-input[formControlName], lily-date-time-local-input[formControl], lily-date-time-local-input[ngModel],
        lily-month-input[formControlName], lily-month-input[formControl], lily-month-input[ngModel],
        lily-week-input[formControlName], lily-week-input[formControl], lily-week-input[ngModel],
        lily-time-input[formControlName], lily-time-input[formControl], lily-time-input[ngModel],
        lily-time-picker-input[formControlName], lily-time-picker-input[formControl], lily-time-picker-input[ngModel],
        lily-color-input[formControlName], lily-color-input[formControl], lily-color-input[ngModel],
        lily-currency-input[formControlName], lily-currency-input[formControl], lily-currency-input[ngModel],
        lily-iban-input[formControlName], lily-iban-input[formControl], lily-iban-input[ngModel],
        lily-postal-code-input[formControlName], lily-postal-code-input[formControl], lily-postal-code-input[ngModel],
        lily-input-with-mask[formControlName], lily-input-with-mask[formControl], lily-input-with-mask[ngModel],
        lily-mentions-input[formControlName], lily-mentions-input[formControl], lily-mentions-input[ngModel],
        lily-one-time-password-input[formControlName], lily-one-time-password-input[formControl], lily-one-time-password-input[ngModel],
        lily-pin-input-div[formControlName], lily-pin-input-div[formControl], lily-pin-input-div[ngModel],
        lily-tag-input-div[formControlName], lily-tag-input-div[formControl], lily-tag-input-div[ngModel],
        lily-measurement-system-input[formControlName], lily-measurement-system-input[formControl], lily-measurement-system-input[ngModel],
        lily-measurement-unit-input[formControlName], lily-measurement-unit-input[formControl], lily-measurement-unit-input[ngModel],
        lily-measurement-instance-input[formControlName], lily-measurement-instance-input[formControl], lily-measurement-instance-input[ngModel],
        lily-angle-slider-range-input[formControlName], lily-angle-slider-range-input[formControl], lily-angle-slider-range-input[ngModel],
        lily-range-input[formControlName], lily-range-input[formControl], lily-range-input[ngModel],
        lily-slider[formControlName], lily-slider[formControl], lily-slider[ngModel],
        lily-select[formControlName], lily-select[formControl], lily-select[ngModel],
        lily-select-with-extras[formControlName], lily-select-with-extras[formControl], lily-select-with-extras[ngModel],
        lily-multi-select[formControlName], lily-multi-select[formControl], lily-multi-select[ngModel],
        lily-multi-select-with-extras[formControlName], lily-multi-select-with-extras[formControl], lily-multi-select-with-extras[ngModel],
        lily-theme-select[formControlName], lily-theme-select[formControl], lily-theme-select[ngModel],
        lily-combobox[formControlName], lily-combobox[formControl], lily-combobox[ngModel],
        lily-autosuggest[formControlName], lily-autosuggest[formControl], lily-autosuggest[ngModel],
        lily-date-field[formControlName], lily-date-field[formControl], lily-date-field[ngModel],
        lily-wheel-picker[formControlName], lily-wheel-picker[formControl], lily-wheel-picker[ngModel],
        lily-numeric-rating-scale-picker[formControlName], lily-numeric-rating-scale-picker[formControl], lily-numeric-rating-scale-picker[ngModel],
        lily-hidden-input[formControlName], lily-hidden-input[formControl], lily-hidden-input[ngModel],
        lily-checkbox-input[formControlName], lily-checkbox-input[formControl], lily-checkbox-input[ngModel],
        lily-switch-button[formControlName], lily-switch-button[formControl], lily-switch-button[ngModel],
        lily-accordion-checkbox[formControlName], lily-accordion-checkbox[formControl], lily-accordion-checkbox[ngModel],
        lily-toggle-button[formControlName], lily-toggle-button[formControl], lily-toggle-button[ngModel],
        lily-chat-composer[formControlName], lily-chat-composer[formControl], lily-chat-composer[ngModel],
        lily-dial[formControlName], lily-dial[formControl], lily-dial[ngModel],
        lily-editable[formControlName], lily-editable[formControl], lily-editable[ngModel],
        lily-checkbox-group[formControlName], lily-checkbox-group[formControl], lily-checkbox-group[ngModel],
        lily-radio-group[formControlName], lily-radio-group[formControl], lily-radio-group[ngModel],
        lily-color-radio-group[formControlName], lily-color-radio-group[formControl], lily-color-radio-group[ngModel],
        lily-emoji-character-radio-group[formControlName], lily-emoji-character-radio-group[formControl], lily-emoji-character-radio-group[ngModel],
        lily-five-face-rating-radio-group[formControlName], lily-five-face-rating-radio-group[formControl], lily-five-face-rating-radio-group[ngModel],
        lily-five-star-rating-radio-group[formControlName], lily-five-star-rating-radio-group[formControl], lily-five-star-rating-radio-group[ngModel],
        lily-net-promoter-score-radio-group[formControlName], lily-net-promoter-score-radio-group[formControl], lily-net-promoter-score-radio-group[ngModel],
        lily-red-amber-green-radio-group[formControlName], lily-red-amber-green-radio-group[formControl], lily-red-amber-green-radio-group[ngModel],
        lily-red-orange-yellow-green-blue-radio-group[formControlName], lily-red-orange-yellow-green-blue-radio-group[formControl], lily-red-orange-yellow-green-blue-radio-group[ngModel]`,
    standalone: true,
    providers: [
        { provide: LILY_FORM_MANAGED, useValue: true },
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => LilyFormControl),
            multi: true,
        },
    ],
    host: { "(focusout)": "focusOut($event)", "(change)": "groupChange($event)" },
})
export class LilyFormControl implements ControlValueAccessor {
    private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    private readonly injector = inject(Injector);
    private readonly model = inject(LILY_FORM_VALUE, { self: true, optional: true });
    private readonly disabledState = inject(LILY_FORM_DISABLED, { self: true, optional: true });
    // A group with no model of its own: its value is what is checked inside it.
    private readonly several = this.host.tagName === "LILY-CHECKBOX-GROUP";
    private onChange: (value: unknown) => void = () => {};
    private onTouched: () => void = () => {};
    // The group's value and disabled state, for choices that arrive later.
    private held: unknown;
    private isDisabled = false;
    private readonly disabledByForm = new Set<HTMLInputElement>();
    // Set while writeValue sets the model, whose change event would otherwise report the form's own value back to it.
    private writing = false;

    constructor() {
        const model = this.model;
        if (!model) {
            // On the server there is no observer, and nothing arrives later.
            if (typeof MutationObserver === "undefined") return;
            // Choices that arrive later, such as a list that was loading, take the value and the disabled state.
            const observer = new MutationObserver((records) => this.adopt(records));
            observer.observe(this.host, { childList: true, subtree: true });
            inject(DestroyRef).onDestroy(() => observer.disconnect());
            return;
        }
        const subscription = model.subscribe((value) => {
            if (!this.writing) this.onChange(value);
        });
        inject(DestroyRef).onDestroy(() => subscription.unsubscribe());
    }

    writeValue(value: unknown): void {
        const model = this.model;
        if (model) {
            this.writing = true;
            try {
                model.set(empty(value, model()));
            } finally {
                this.writing = false;
            }
            return;
        }
        this.held = value;
        const check = () => {
            for (const choice of this.choices()) choice.checked = this.holds(choice);
        };
        // The choices are projected, so they may not be in the group yet; a choice's own [checked] binding renders later.
        check();
        afterNextRender(check, { injector: this.injector });
    }

    registerOnChange(fn: (value: unknown) => void): void {
        this.onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this.onTouched = fn;
    }

    private holds(choice: HTMLInputElement): boolean {
        const held = this.held;
        if (this.several) return Array.isArray(held) && held.map(String).includes(choice.value);
        return held != null && choice.value === String(held);
    }

    private adopt(records: MutationRecord[]): void {
        const added = records.flatMap((record) =>
            Array.from(record.addedNodes).flatMap((node) =>
                node instanceof Element
                    ? [node, ...node.querySelectorAll("*")].filter((el) => el.matches(CONTROLS))
                    : [],
            ),
        ) as HTMLInputElement[];
        // The observer runs after the render, so a choice's own bindings, its value among them, are in place.
        for (const control of added) {
            if (control.type === this.choiceType()) control.checked = this.holds(control);
            if (this.isDisabled) this.disable(control);
        }
    }

    private disable(control: HTMLInputElement): void {
        if (control.disabled) return;
        control.disabled = true;
        this.disabledByForm.add(control);
    }

    setDisabledState(isDisabled: boolean): void {
        this.isDisabled = isDisabled;
        if (this.disabledState) {
            this.disabledState.set(isDisabled);
            return;
        }
        const apply = () => {
            if (!isDisabled) {
                for (const control of this.disabledByForm) control.disabled = false;
                this.disabledByForm.clear();
                return;
            }
            // Only what this disables is enabled again: a choice disabled in its own markup stays disabled.
            for (const control of this.host.querySelectorAll<HTMLInputElement>(CONTROLS))
                this.disable(control);
        };
        apply();
        afterNextRender(apply, { injector: this.injector });
    }

    protected focusOut(event: FocusEvent): void {
        const next = event.relatedTarget;
        if (next instanceof Node && this.host.contains(next)) return;
        this.onTouched();
    }

    protected groupChange(event: Event): void {
        if (this.model) return;
        const target = event.target;
        if (!(target instanceof HTMLInputElement) || target.type !== this.choiceType()) return;
        if (this.several) {
            const checked = this.choices().filter((choice) => choice.checked);
            this.held = checked.map((choice) => choice.value);
            this.onChange(this.held);
        } else if (target.checked) {
            this.held = target.value;
            this.onChange(target.value);
        }
    }

    private choiceType(): string {
        return this.several ? "checkbox" : "radio";
    }

    private choices(): HTMLInputElement[] {
        return Array.from(
            this.host.querySelectorAll<HTMLInputElement>(`input[type="${this.choiceType()}"]`),
        );
    }
}
