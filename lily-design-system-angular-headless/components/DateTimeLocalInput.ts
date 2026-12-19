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
 * DateTimeLocalInput — an input for entering a date and time without time zone <input type="datetime-local">
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `date-time-local-input` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-date-time-local-input",
    providers: [provideFormValue(() => DateTimeLocalInput, "value")],
    standalone: true,
    template: `<input
      [attr.id]="id() ?? null"
      class="date-time-local-input {{ className() }}"
      type="datetime-local"
      [attr.aria-label]="label() || null"
      [attr.aria-labelledby]="ariaLabelledby() || null"
      autocomplete="off"
      [attr.min]="min() ?? null"
      [attr.max]="max() ?? null"
      [value]="value()"
      (input)="value.set($any($event.target).value)"
      [disabled]="disabled()"
      [required]="required()"
    />`,
    host: { "[attr.id]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DateTimeLocalInput implements AfterViewInit {
    private readonly lilyHost = inject(ElementRef);

    /** Accessible label, applied to aria-label; optional when a <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). */
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** The id of the inner control, so a <label for> or lily-field inputId reaches it (the host gets none). */
    readonly id = input<string | undefined>(undefined);
    /** Extra CSS classes appended to the base class. */
    readonly className = input<string>("");
    /** Earliest date and time. */
    readonly min = input<string | undefined>(undefined);
    /** Latest date and time. */
    readonly max = input<string | undefined>(undefined);
    /** Bindable input value. */
    readonly value = model<string>("");
    /** Whether the input is required for form submission. */
    readonly required = input<boolean>(false);
    /** Whether the input is disabled. */
    readonly disabled = input<boolean>(false);

    constructor() {
        restoreOnFormReset(this.value);
    }

    // After the view, so a <label for> or a wrapping <label> counts as a name too (tasks.md P85-T24).
    ngAfterViewInit(): void {
        const host: HTMLElement = this.lilyHost.nativeElement;
        warnMissingName(
            "DateTimeLocalInput",
            this.label(),
            host.getAttribute("aria-label"),
            this.ariaLabelledby(),
            host.querySelector("input")?.labels?.length,
        );
    }
}
