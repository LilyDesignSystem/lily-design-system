import { rangeLimits } from "./range-value";
import { dialKey, dialPercent, dialValue } from "./dial-keys";
import {
    ChangeDetectionStrategy,
    Component,
    computed,
    input,
    model,
    OnInit,
    signal,
} from "@angular/core";
import { provideFormDisabled, provideFormValue } from "./form-value";
import { warnMissingName } from "./dev-warning";

/**
 * Dial — a rotary dial control for selecting a value
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `dial` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-dial",
    providers: [
        provideFormValue(() => Dial, "value"),
        provideFormDisabled(() => Dial, "formDisabled"),
    ],
    standalone: true,
    template: `<div
    class="dial {{ className() }}"
    role="slider"
    [attr.tabindex]="unavailable() ? -1 : 0"
    [attr.aria-label]="label() || ariaLabel() || null"
    [attr.aria-labelledby]="ariaLabelledby() || null"
    [attr.aria-valuenow]="position()"
    [attr.aria-valuemin]="limits().min"
    [attr.aria-valuemax]="limits().max"
    [attr.aria-disabled]="unavailable() ? 'true' : null"
    [style.--dial-value]="percent()"
    (keydown)="onKeydown($event)"
  ><ng-content /></div>`,
    host: {
        "[attr.aria-disabled]": "null",
        "[attr.aria-label]": "null",
        "[attr.aria-labelledby]": "null",
    },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dial implements OnInit {
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    /** Current value. Two-way bindable. */
    readonly value = model<number>(0);
    readonly min = input<number>(0);
    readonly max = input<number>(100);
    readonly step = input<number>(1);
    readonly disabled = input<boolean>(false);
    readonly className = input<string>("");

    readonly ariaDisabled = input<boolean | string>(false, { alias: "aria-disabled" });
    /** Set by LilyFormControl when the form control is disabled. */
    readonly formDisabled = signal(false);
    protected readonly unavailable = computed(
        () =>
            this.disabled() ||
            this.formDisabled() ||
            this.ariaDisabled() === true ||
            this.ariaDisabled() === "true",
    );
    protected readonly limits = computed(() => rangeLimits(this.min(), this.max()));
    protected readonly position = computed(() =>
        dialValue(this.value(), this.limits().min, this.limits().max),
    );

    protected readonly percent = computed(() =>
        dialPercent(this.position(), this.limits().min, this.limits().max),
    );

    protected onKeydown(event: KeyboardEvent): void {
        if (this.unavailable()) return;
        const next = dialKey(
            event,
            event.currentTarget as Element,
            this.position(),
            this.limits().min,
            this.limits().max,
            this.step(),
        );
        if (next !== undefined) this.value.set(next);
    }

    ngOnInit(): void {
        warnMissingName("Dial", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
