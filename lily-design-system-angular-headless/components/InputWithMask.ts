import { ChangeDetectionStrategy, Component, input, model } from "@angular/core";
import { restoreOnFormReset } from "./form-reset";
import { provideFormValue } from "./form-value";

/**
 * InputWithMask — an input displaying a format mask placeholder for the user to fill in
 *
 * Headless Angular component: the mask is shown, and exposed as data-mask; the component does not change what is typed.
 * Ships zero CSS.
 */
@Component({
    selector: "lily-input-with-mask",
    providers: [provideFormValue(() => InputWithMask, "value")],
    standalone: true,
    template: `<div class="input-with-mask {{ className() }}" [attr.data-mask]="mask()">
        <span class="input-with-mask-display" aria-hidden="true">{{ mask() }}</span>
        <input [attr.name]="name() || null" [attr.form]="form() || null"
            class="input-with-mask-control"
            type="text"
            [attr.aria-label]="label() || ariaLabel() || null" [attr.id]="inputId() || null" [attr.aria-labelledby]="labelledBy() || ariaLabelledby() || null" [attr.aria-describedby]="ariaDescribedby() || null" [attr.aria-invalid]="ariaInvalid() ?? null" [attr.aria-errormessage]="ariaErrormessage() || null"
            [value]="value()"
            [attr.placeholder]="placeholder() || null"
            [disabled]="disabled()"
            (input)="value.set($any($event.target).value)"
        />
    </div>`,
    host: {
        "[attr.aria-label]": "null",
        "[attr.aria-labelledby]": "null",
        "[attr.aria-describedby]": "null",
        "[attr.aria-invalid]": "null",
        "[attr.aria-errormessage]": "null",
    },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputWithMask {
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
    /** The id of the error message, written as `aria-errormessage`; it goes on the element inside. */
    readonly ariaErrormessage = input<string | undefined>(undefined, {
        alias: "aria-errormessage",
    });
    /** The id of the inner control, for a <label for> such as Field's; a visible label then names it, and label is optional (tasks.md P85-T24). */
    readonly inputId = input<string | undefined>();
    /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
    readonly labelledBy = input<string | undefined>();
    /** Form field name, on the inner control, so a form submits what was typed. */
    readonly name = input<string>("");
    /** The id of the form the control belongs to, when the component is outside it. */
    readonly form = input<string>();
    readonly mask = input.required<string>();
    readonly value = model<string>("");
    readonly placeholder = input<string>("");
    readonly disabled = input<boolean>(false);
    readonly className = input<string>("");

    constructor() {
        restoreOnFormReset(this.value);
    }
}
