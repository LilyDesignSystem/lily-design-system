import {
    ChangeDetectionStrategy,
    Component,
    input,
    model,
    ElementRef,
    AfterViewInit,
    inject,
} from "@angular/core";
import { warnMissingName } from "./dev-warning";
import { restoreOnFormReset } from "./form-reset";
import { provideFormValue } from "./form-value";

/**
 * OneTimePasswordInput — a single one-time-password input with a numeric keypad, SMS autofill, and a fixed length
 *
 * Headless Angular component. ONE real native `<input>` (not segmented boxes
 * like PinInputDiv) so SMS / password-manager autofill and paste work.
 * Renders the kebab-case class hook `one-time-password-input` plus the
 * consumer-provided `className`. Ships zero CSS.
 *
 * Inputs: `label` (required, aria-label), `length` (required, maxlength and
 * data-length — no default), `value` (model), `inputMode` (default "numeric"),
 * `pattern` (default "[0-9]*"), `name`, `required`, `disabled`.
 *
 * Deviation from the Svelte canonical: Angular has no rest-props spread, so
 * arbitrary attributes set on `<lily-one-time-password-input>` land on the
 * host element, not on the inner `<input>`; use the named inputs instead.
 */
@Component({
    selector: "lily-one-time-password-input",
    providers: [provideFormValue(() => OneTimePasswordInput, "value")],
    standalone: true,
    template: `<input
      [attr.id]="id() ?? null"
    class="one-time-password-input {{ className() }}"
    type="text"
    [attr.inputmode]="inputMode()"
    autocomplete="one-time-code"
    [attr.maxlength]="length()"
    [attr.pattern]="pattern()"
    [attr.spellcheck]="'false'"
    autocapitalize="off"
    [attr.aria-label]="label() || ariaLabel() || null"
    [attr.aria-labelledby]="ariaLabelledby() || null" [attr.aria-describedby]="ariaDescribedby() || null" [attr.aria-invalid]="ariaInvalid() ?? null"
    [attr.data-length]="length()"
    [attr.name]="name() ?? null"
    [value]="value()"
    (input)="value.set($any($event.target).value)"
    [required]="required()"
    [disabled]="disabled()"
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
export class OneTimePasswordInput implements AfterViewInit {
    private readonly lilyHost = inject(ElementRef);

    /** Accessible label, applied to aria-label; optional when a <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). */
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
    /** Number of characters in the code (maxlength). No default. */
    readonly length = input.required<number>();
    /** Extra CSS classes appended to the base class. */
    readonly className = input<string>("");
    /** Bindable code value. */
    readonly value = model<string>("");
    /** Soft keyboard hint; use "text" for alphanumeric codes. */
    readonly inputMode = input<string>("numeric");
    /** Validation pattern; use e.g. "[A-Za-z0-9]*" for alphanumeric codes. */
    readonly pattern = input<string>("[0-9]*");
    /** Form field name. */
    readonly name = input<string | undefined>(undefined);
    readonly required = input<boolean>(false);
    readonly disabled = input<boolean>(false);

    constructor() {
        restoreOnFormReset(this.value);
    }

    // After the view, so a <label for> or a wrapping <label> counts as a name too (tasks.md P85-T24).
    ngAfterViewInit(): void {
        const host: HTMLElement = this.lilyHost.nativeElement;
        warnMissingName(
            "OneTimePasswordInput",
            this.label(),
            this.ariaLabel(),
            this.ariaLabelledby(),
            host.querySelector("input")?.labels?.length,
        );
    }
}
