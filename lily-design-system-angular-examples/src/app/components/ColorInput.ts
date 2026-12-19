import { ChangeDetectionStrategy, Component, input, model } from "@angular/core";
import { restoreOnFormReset } from "./form-reset";
import { provideFormValue } from "./form-value";

/**
 * ColorInput — an input for selecting a color value <input type="color">
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `color-input` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-color-input",
    providers: [provideFormValue(() => ColorInput, "value")],
    standalone: true,
    template: `<input
      class="color-input {{ className() }}"
      type="color"
      [attr.aria-label]="label() || null"
      [attr.aria-labelledby]="ariaLabelledby() || null"
      autocomplete="off"
      [attr.name]="name() ?? null"
      [attr.id]="id() ?? null"
      [value]="value()"
      (input)="value.set($any($event.target).value)"
      [disabled]="disabled()"
      [required]="required()"
    />`,
    // The id belongs on the input: left on the host too it would be a duplicate.
    host: { "[attr.id]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ColorInput {
    /** Accessible label, applied to aria-label; optional when a <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). */
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** Extra CSS classes appended to the base class. */
    readonly className = input<string>("");
    /** Form field name. */
    readonly name = input<string | undefined>(undefined);
    /** Id of the input. */
    readonly id = input<string | undefined>(undefined);
    /** Bindable input value. */
    readonly value = model<string>("");
    /** Whether the input is required for form submission. */
    readonly required = input<boolean>(false);
    /** Whether the input is disabled. */
    readonly disabled = input<boolean>(false);

    constructor() {
        restoreOnFormReset(this.value);
    }
}
