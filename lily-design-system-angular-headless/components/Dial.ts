import { dialKey, dialValue } from "./dial-keys";
import { ChangeDetectionStrategy, Component, computed, input, model, OnInit } from "@angular/core";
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
    standalone: true,
    template: `<div
    class="dial {{ className() }}"
    role="slider"
    [attr.tabindex]="disabled() ? -1 : 0"
    [attr.aria-label]="label() || ariaLabel() || null"
    [attr.aria-labelledby]="ariaLabelledby() || null"
    [attr.aria-valuenow]="position()"
    [attr.aria-valuemin]="min()"
    [attr.aria-valuemax]="max()"
    [attr.aria-disabled]="disabled() ? 'true' : null"
    (keydown)="onKeydown($event)"
  ><ng-content /></div>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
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

    protected readonly position = computed(() => dialValue(this.value(), this.min(), this.max()));

    protected onKeydown(event: KeyboardEvent): void {
        if (this.disabled()) return;
        const next = dialKey(
            event,
            event.currentTarget as Element,
            this.position(),
            this.min(),
            this.max(),
            this.step(),
        );
        if (next !== undefined) this.value.set(next);
    }

    ngOnInit(): void {
        warnMissingName("Dial", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
