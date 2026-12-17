import { ChangeDetectionStrategy, Component, input, model } from "@angular/core";
import { restoreOnFormReset } from "./form-reset";
import { provideFormValue } from "./form-value";

/**
 * HiddenInput — a hidden input for including data in form submission <input type="hidden">
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `hidden-input` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-hidden-input",
    providers: [provideFormValue(() => HiddenInput, "value")],
    standalone: true,
    template: `<input
      class="hidden-input {{ className() }}"
      type="hidden"
      [attr.aria-label]="label() || null"
      autocomplete="off"
      [attr.name]="name() ?? null"
      [value]="value()"
      (input)="value.set($any($event.target).value)"
      [disabled]="disabled()"
      [required]="required()"
    />`,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HiddenInput {
    /** Accessible label, applied to aria-label. */
    readonly label = input<string>("");
    /** Extra CSS classes appended to the base class. */
    readonly className = input<string>("");
    /** Form field name. */
    readonly name = input<string | undefined>(undefined);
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
