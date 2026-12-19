import { ChangeDetectionStrategy, Component, input, model } from "@angular/core";

/**
 * ColorRadioInput — a radio input for one choice of a color swatch <input type="radio">
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `color-radio-input` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-color-radio-input",
    standalone: true,
    template: `<input
      [attr.id]="id() ?? null"
      class="color-radio-input {{ className() }}"
      type="radio"
      [attr.aria-label]="label() || ariaLabel() || null"
      [attr.aria-labelledby]="ariaLabelledby() || null" [attr.aria-describedby]="ariaDescribedby() || null" [attr.aria-invalid]="ariaInvalid() ?? null"
      autocomplete="off"
      [attr.name]="name() ?? null"
      [checked]="checked()"
      [value]="value() || color()"
      [attr.data-color]="color() || null"
      [style.--color-radio-input-color]="color() || null"
      (input)="value.set($any($event.target).value)"
      [disabled]="disabled()"
      [required]="required()"
    />`,
    host: {
        "[attr.id]": "null",
        "[attr.aria-label]": "null",
        "[attr.aria-describedby]": "null",
        "[attr.aria-invalid]": "null",
        "[attr.aria-labelledby]": "null",
    },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ColorRadioInput {
    /** The CSS colour: data-color, --color-radio-input-color, and the value when none is given. */
    readonly color = input<string>("");
    /** Accessible label, applied to aria-label: the colour's name in words. */
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    /** The ids of the description and error text, written as `aria-describedby`; they go on the element inside. */
    readonly ariaDescribedby = input<string | undefined>(undefined, { alias: "aria-describedby" });
    /** `aria-invalid`, for an error found by a script or the server; it goes on the element inside. */
    readonly ariaInvalid = input<boolean | string | undefined>(undefined, {
        alias: "aria-invalid",
    });
    /** The id of the inner control, so a <label for> or lily-field inputId reaches it (the host gets none). */
    readonly id = input<string | undefined>(undefined);
    /** Extra CSS classes appended to the base class. */
    readonly className = input<string>("");
    /** Form field name, shared by the group. */
    readonly name = input<string | undefined>(undefined);
    /** Whether this radio is the chosen one. */
    readonly checked = input<boolean>(false);
    /** Bindable input value. */
    readonly value = model<string>("");
    /** Whether the input is required for form submission. */
    readonly required = input<boolean>(false);
    /** Whether the input is disabled. */
    readonly disabled = input<boolean>(false);
}
