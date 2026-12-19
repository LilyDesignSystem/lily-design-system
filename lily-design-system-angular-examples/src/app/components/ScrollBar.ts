import { ChangeDetectionStrategy, Component, input, model, OnInit } from "@angular/core";
import { warnMissingName } from "./dev-warning";

/**
 * ScrollBar — a custom scrollbar element
 *
 * Headless Angular component. Renders a focusable `<div role="scrollbar">`
 * with the kebab-case class hook `scroll-bar` and the consumer-provided
 * `className`. Ships zero CSS; the consumer styles via the class hook.
 *
 * The keys move the two-way `value`: Arrow Up/Left and Arrow Down/Right by
 * `step`, Page Up/Page Down by `pageStep`, Home/End to `min`/`max`, clamped.
 * The consumer scrolls its content to the value, writes the value back as the
 * content scrolls, and handles drag.
 */
@Component({
    selector: "lily-scroll-bar",
    standalone: true,
    template: `<div
    class="scroll-bar {{ className() }}"
    role="scrollbar"
    tabindex="0"
    [attr.aria-label]="label() || ariaLabel() || null"
    [attr.aria-labelledby]="ariaLabelledby() || null"
    [attr.aria-orientation]="orientation()"
    [attr.aria-controls]="controls() || null"
    [attr.aria-valuenow]="value()"
    [attr.aria-valuemin]="min()"
    [attr.aria-valuemax]="max()"
    (keydown)="onKeydown($event)"
  ><ng-content /></div>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScrollBar implements OnInit {
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    readonly orientation = input<"vertical" | "horizontal">("vertical");
    /** Scroll position. Two-way bindable. */
    readonly value = model<number>(0);
    readonly min = input<number>(0);
    readonly max = input<number>(100);
    /** Arrow-key increment. */
    readonly step = input<number>(1);
    /** Page Up / Page Down increment. */
    readonly pageStep = input<number>(10);
    /** Id of the scrolled element, via aria-controls. */
    readonly controls = input<string>("");
    readonly className = input<string>("");

    private clamp(v: number): number {
        return Math.min(this.max(), Math.max(this.min(), v));
    }

    protected onKeydown(event: KeyboardEvent): void {
        // Alt, Ctrl and Meta arrows are the browser's, Back and Forward among them (tasks.md P69-T2).
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        // Right-to-left swaps the horizontal arrows (tasks.md P68-T1).
        let key = event.key;
        if (
            this.orientation() === "horizontal" &&
            (key === "ArrowLeft" || key === "ArrowRight") &&
            getComputedStyle(event.currentTarget as Element).direction === "rtl"
        )
            key = key === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
        switch (key) {
            case "ArrowUp":
            case "ArrowLeft":
                this.value.set(this.clamp(this.value() - this.step()));
                break;
            case "ArrowDown":
            case "ArrowRight":
                this.value.set(this.clamp(this.value() + this.step()));
                break;
            case "PageUp":
                this.value.set(this.clamp(this.value() - this.pageStep()));
                break;
            case "PageDown":
                this.value.set(this.clamp(this.value() + this.pageStep()));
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
        warnMissingName("ScrollBar", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
