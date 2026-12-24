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
import { rangeLimits, steppedRangeValue } from "./range-value";
import { provideFormValue } from "./form-value";

/**
 * AngleSliderRangeInput — a range input for selecting an angle in degrees
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `angle-slider-range-input` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-angle-slider-range-input",
    providers: [provideFormValue(() => AngleSliderRangeInput, "value")],
    standalone: true,
    template: `<input
      class="angle-slider-range-input {{ className() }}"
      type="range"
      [attr.aria-label]="label() || ariaLabel() || null"
      [attr.aria-labelledby]="ariaLabelledby() || null" [attr.aria-describedby]="ariaDescribedby() || null" [attr.aria-invalid]="ariaInvalid() ?? null"
      autocomplete="off"
      [min]="limits().min"
      [max]="limits().max"
      [step]="step()"
      [attr.form]="form() ?? null"
      [attr.name]="name() ?? null"
      [attr.id]="id() ?? null"
      [attr.aria-valuemin]="limits().min"
      [attr.aria-valuemax]="limits().max"
      [attr.aria-valuenow]="position()"
      [attr.aria-valuetext]="position() + valueTextSuffix()"
      [attr.value]="initial"
      [value]="position()"
      (input)="move($event)"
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
export class AngleSliderRangeInput implements AfterViewInit {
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
    /** Extra CSS classes appended to the base class. */
    readonly className = input<string>("");
    /** Smallest angle. */
    readonly min = input<number>(0);
    /** Largest angle. */
    readonly max = input<number>(360);
    /** Angle step. */
    readonly step = input<number>(1);
    /** ID of an external form that owns the input. */
    readonly form = input<string>();
    /** Form field name. */
    readonly name = input<string | undefined>(undefined);
    /** Id of the input. */
    readonly id = input<string | undefined>(undefined);
    /** Appended to the value in aria-valuetext: consumer-supplied, such as " degrees". */
    readonly valueTextSuffix = input<string>("°");
    /** Bindable input value. */
    readonly value = model<string>("");
    /** Whether the input is required for form submission. */
    readonly required = input<boolean>(false);
    /** Whether the input is disabled. */
    readonly disabled = input<boolean>(false);

    protected readonly limits = computed(() => rangeLimits(this.min(), this.max(), 360));
    protected readonly position = computed(() => {
        const raw = String(this.value() ?? "").trim();
        const { min, max } = this.limits();
        return steppedRangeValue(raw ? Number(raw) : NaN, min, max, this.step());
    });
    protected initial!: number;

    ngOnInit(): void {
        this.initial = this.position();
    }

    constructor() {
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
            "AngleSliderRangeInput",
            this.label(),
            this.ariaLabel(),
            this.ariaLabelledby(),
            host.querySelector("input")?.labels?.length,
        );
    }
}
