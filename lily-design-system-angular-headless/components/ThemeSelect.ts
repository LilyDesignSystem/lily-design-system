import { ChangeDetectionStrategy, Component, input, model } from "@angular/core";
import { restoreOnFormReset } from "./form-reset";
import { followOptions, showValue } from "./select-options";
import { provideFormValue } from "./form-value";

/**
 * ThemeSelect — a select dropdown for choosing a theme
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `theme-select` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-theme-select",
    providers: [provideFormValue(() => ThemeSelect, "value")],
    standalone: true,
    template: `<select [attr.id]="id() ?? null" class="theme-select {{ className() }}" [attr.aria-label]="label() || ariaLabel() || null" [attr.aria-labelledby]="ariaLabelledby() || null" [attr.aria-describedby]="ariaDescribedby() || null" [attr.aria-invalid]="ariaInvalid() ?? null" [value]="value()" (change)="value.set($any($event.target).value)"><ng-content /></select>`,
    // The id belongs on the field: left on the host too it would be a duplicate.
    host: {
        "[attr.id]": "null",
        "[attr.aria-label]": "null",
        "[attr.aria-describedby]": "null",
        "[attr.aria-invalid]": "null",
        "[attr.aria-labelledby]": "null",
    },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemeSelect {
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
    readonly className = input<string>("");
    readonly value = model<string>("");
    constructor() {
        restoreOnFormReset(this.value);
        followOptions((select) => showValue(select, this.value()));
    }
}
