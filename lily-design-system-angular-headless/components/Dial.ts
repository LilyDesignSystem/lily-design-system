import { ChangeDetectionStrategy, Component, input, model, OnInit } from "@angular/core";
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
    [attr.aria-valuenow]="value()"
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

    private clamp(v: number): number {
        return Math.min(this.max(), Math.max(this.min(), v));
    }

    protected onKeydown(event: KeyboardEvent): void {
        // Alt, Ctrl and Meta arrows are the browser's, Back and Forward among them (tasks.md P69-T2).
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (this.disabled()) return;
        const delta = this.step() * (event.shiftKey ? 10 : 1);
        // Right-to-left swaps the horizontal arrows, as the other components do (tasks.md P68-T2).
        let key = event.key;
        if (
            (key === "ArrowLeft" || key === "ArrowRight") &&
            getComputedStyle(event.currentTarget as Element).direction === "rtl"
        )
            key = key === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
        switch (key) {
            case "ArrowRight":
            case "ArrowUp":
                this.value.set(this.clamp(this.value() + delta));
                break;
            case "ArrowLeft":
            case "ArrowDown":
                this.value.set(this.clamp(this.value() - delta));
                break;
            case "Home":
                this.value.set(this.min());
                break;
            case "End":
                this.value.set(this.max());
                break;
            default:
                return;
        }
        event.preventDefault();
    }

    ngOnInit(): void {
        warnMissingName("Dial", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
