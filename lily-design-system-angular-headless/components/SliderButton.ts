import {
    ChangeDetectionStrategy,
    Component,
    effect,
    input,
    output,
    signal,
    OnInit,
} from "@angular/core";
import { slidePosition } from "./slide-keys";
import { warnMissingName } from "./dev-warning";

/**
 * SliderButton — a button with a slider that the user needs to slide to confirm
 *
 * Headless Angular component. A `<button role="slider">` whose aria-valuenow is the position, 0 to 100.
 * ArrowRight/ArrowLeft move it by `step`; Home returns it to 0; End, Enter or Space complete it (the keyboard
 * fallback for the drag). Reaching 100 emits `confirm` and resets to 0. A disabled button ignores the keys.
 * Ships zero CSS; the consumer draws the track and thumb from aria-valuenow.
 */
@Component({
    selector: "lily-slider-button",
    standalone: true,
    template: `<button
    class="slider-button {{ className() }}"
    type="button"
    role="slider"
    [attr.aria-label]="label() || ariaLabel() || null"
    [attr.aria-labelledby]="ariaLabelledby() || null"
    [attr.aria-valuenow]="position()"
    aria-valuemin="0"
    aria-valuemax="100"
    [disabled]="disabled()"
    (keydown)="onKeydown($event)"
  ><ng-content /></button>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SliderButton implements OnInit {
    /** Accessible label describing the confirmation action. */
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    /** How far one arrow press moves the slider, in percent. */
    readonly step = input<number>(10);
    readonly disabled = input<boolean>(false);
    /** Extra CSS classes appended to the base class. */
    readonly className = input<string>("");
    /** Emitted when the slider reaches 100%. */
    readonly confirm = output<void>();

    protected readonly position = signal(0);

    constructor() {
        effect(() => {
            if (this.disabled()) this.position.set(0);
        });
    }

    protected onKeydown(event: KeyboardEvent): void {
        const next = slidePosition(
            event,
            event.currentTarget as HTMLButtonElement,
            this.position(),
            this.step(),
        );
        if (next === undefined) return;
        this.position.set(next === 100 ? 0 : next);
        if (next === 100) this.confirm.emit();
    }

    ngOnInit(): void {
        warnMissingName("SliderButton", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
