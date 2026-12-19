import { ChangeDetectionStrategy, Component, input, model } from "@angular/core";
import { restoreOnFormReset } from "./form-reset";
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
    template: `<select [attr.id]="id() ?? null" class="theme-select {{ className() }}" [attr.aria-label]="label() || null" [attr.aria-labelledby]="ariaLabelledby() || null" [value]="value()" (change)="value.set($any($event.target).value)"><ng-content /></select>`,
    // The id belongs on the field: left on the host too it would be a duplicate.
    host: { "[attr.id]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemeSelect {
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** The id of the inner control, so a <label for> or lily-field inputId reaches it (the host gets none). */
    readonly id = input<string | undefined>(undefined);
    readonly className = input<string>("");
    readonly value = model<string>("");
    constructor() {
        restoreOnFormReset(this.value);
    }
}
