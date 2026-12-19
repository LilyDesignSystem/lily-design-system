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
 * CheckboxInput — a checkbox input for toggling a boolean value <input type="checkbox">
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `checkbox-input` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-checkbox-input",
    providers: [provideFormValue(() => CheckboxInput, "checked")],
    standalone: true,
    template: `<input
      class="checkbox-input {{ className() }}"
      type="checkbox"
      [attr.aria-label]="label() || ariaLabel() || null"
      [attr.aria-labelledby]="ariaLabelledby() || null" [attr.aria-describedby]="ariaDescribedby() || null" [attr.aria-invalid]="ariaInvalid() ?? null"
      autocomplete="off"
      [attr.name]="name() ?? null"
      [attr.id]="id() ?? null"
      [attr.value]="value() || null"
      [checked]="checked()"
      (change)="checked.set($any($event.target).checked)"
      [disabled]="disabled()"
      [required]="required()"
    />`,
    // The id belongs on the input: left on the host too it would be a duplicate.
    host: {
        "[attr.id]": "null",
        "[attr.aria-label]": "null",
        "[attr.aria-describedby]": "null",
        "[attr.aria-invalid]": "null",
        "[attr.aria-labelledby]": "null",
    },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckboxInput implements AfterViewInit {
    private readonly lilyHost = inject(ElementRef);

    /** Accessible label, applied to aria-label; optional when a <label for> or aria-labelledby names it (P85-T6). */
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
    /** Extra CSS classes appended to the base class. */
    readonly className = input<string>("");
    /** Whether the box is checked; two-way. */
    readonly checked = model<boolean>(false);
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
        restoreOnFormReset(this.checked);
    }

    // After the view, so a <label for> or a wrapping <label> counts as a name too (tasks.md P85-T6).
    ngAfterViewInit(): void {
        const host: HTMLElement = this.lilyHost.nativeElement;
        warnMissingName(
            "CheckboxInput",
            this.label(),
            this.ariaLabel(),
            this.ariaLabelledby(),
            host.querySelector("input")?.labels?.length,
        );
    }
}
