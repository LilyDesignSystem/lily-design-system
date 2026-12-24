import {
    ChangeDetectionStrategy,
    Component,
    computed,
    input,
    model,
    ElementRef,
    AfterViewInit,
    inject,
} from "@angular/core";
import { warnMissingName } from "./dev-warning";
import { restoreOnFormReset } from "./form-reset";
import { rangeLimits, rangeValue } from "./range-value";
import { provideFormValue } from "./form-value";

/**
 * RangeInput — a slider input for selecting a value within a range <input type="range">
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `range-input` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-range-input",
    providers: [provideFormValue(() => RangeInput, "value")],
    standalone: true,
    template: `<input
      [attr.id]="id() ?? null"
      class="range-input {{ className() }}"
      type="range"
      [attr.aria-label]="label() || ariaLabel() || null"
      [attr.aria-labelledby]="ariaLabelledby() || null" [attr.aria-describedby]="ariaDescribedby() || null" [attr.aria-invalid]="ariaInvalid() ?? null"
      autocomplete="off"
      [attr.name]="name() ?? null"
      [attr.form]="form() ?? null"
      [min]="limits().min"
      [max]="limits().max"
      [step]="step()"
      [attr.value]="initial"
      [value]="position()"
      (input)="move($event)"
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
export class RangeInput implements AfterViewInit {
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
    /** Extra CSS classes appended to the base class. */
    readonly className = input<string>("");
    /** Field name submitted by the native input. */
    readonly name = input<string>();
    /** Id of an external form that owns the input. */
    readonly form = input<string>();
    /** Smallest value. */
    readonly min = input<number>(0);
    /** Largest value. */
    readonly max = input<number>(100);
    /** Value step. */
    readonly step = input<number>(1);
    /** Bindable input value. */
    readonly value = model<string>("");
    /** Whether the input is required for form submission. */
    readonly required = input<boolean>(false);
    /** Whether the input is disabled. */
    readonly disabled = input<boolean>(false);

    protected readonly limits = computed(() => rangeLimits(this.min(), this.max()));
    protected readonly position = computed(() => {
        const raw = String(this.value() ?? "").trim();
        const { min, max } = this.limits();
        return rangeValue(raw ? Number(raw) : NaN, min, max);
    });
    protected initial!: number;

    ngOnInit(): void {
        this.initial = this.position();
    }

    constructor() {
        // Read the browser's clamped, step-rounded position after a reset.
        // An empty model still represents an unanswered field.
        restoreOnFormReset(this.value, 0, this.form, undefined, (initial) =>
            initial ? this.lilyHost.nativeElement.querySelector("input").value : initial,
        );
    }

    protected move(event: Event): void {
        const field = event.currentTarget as HTMLInputElement;
        if (!field.matches(":disabled")) this.value.set(field.value);
    }

    // After the view, so a <label for> or a wrapping <label> counts as a name too (tasks.md P85-T24).
    ngAfterViewInit(): void {
        const host: HTMLElement = this.lilyHost.nativeElement;
        warnMissingName(
            "RangeInput",
            this.label(),
            this.ariaLabel(),
            this.ariaLabelledby(),
            host.querySelector("input")?.labels?.length,
        );
    }
}
