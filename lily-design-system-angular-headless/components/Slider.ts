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
 * Slider — a draggable control for selecting a value along a track
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `slider` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-slider",
    providers: [provideFormValue(() => Slider, "value")],
    standalone: true,
    template: `<input
      [attr.id]="id() ?? null"
      class="slider {{ className() }}"
      type="range"
      [attr.aria-label]="label() || ariaLabel() || null"
      [attr.aria-labelledby]="ariaLabelledby() || null" [attr.aria-describedby]="ariaDescribedby() || null" [attr.aria-invalid]="ariaInvalid() ?? null"
      [attr.name]="name() ?? null"
      [attr.form]="form() ?? null"
      [min]="limits().min"
      [max]="limits().max"
      [step]="step()"
      [attr.value]="initial"
      [value]="position()"
      (input)="onInput($event)"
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
export class Slider implements AfterViewInit {
    private readonly lilyHost = inject(ElementRef);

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
    /** Field name submitted by the native slider. */
    readonly name = input<string>();
    /** Id of an external form that owns the slider. */
    readonly form = input<string>();
    /** Current value (two-way: [(value)]). */
    readonly value = model<number>(0);
    readonly min = input<number>(0);
    readonly max = input<number>(100);
    readonly step = input<number>(1);
    readonly disabled = input<boolean>(false);

    protected readonly limits = computed(() => rangeLimits(this.min(), this.max()));
    protected readonly position = computed(() => {
        const { min, max } = this.limits();
        return rangeValue(this.value(), min, max);
    });
    protected initial!: number;

    ngOnInit(): void {
        this.initial = this.position();
    }

    constructor() {
        // Read the native reset position after the current limits and step apply.
        restoreOnFormReset(
            this.value,
            0,
            this.form,
            undefined,
            () => this.lilyHost.nativeElement.querySelector("input").valueAsNumber,
        );
    }

    onInput(event: Event): void {
        const field = event.target as HTMLInputElement;
        if (!field.matches(":disabled")) this.value.set(field.valueAsNumber);
    }

    // After the view, so a <label for> or a wrapping <label> counts as a name too (tasks.md P85-T24).
    ngAfterViewInit(): void {
        const host: HTMLElement = this.lilyHost.nativeElement;
        warnMissingName(
            "Slider",
            this.label(),
            this.ariaLabel(),
            this.ariaLabelledby(),
            host.querySelector("input")?.labels?.length,
        );
    }
}
