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
      [attr.id]="id() ?? null" class="slider {{ className() }}" type="range" [attr.aria-label]="label() || null" [attr.aria-labelledby]="ariaLabelledby() || null" [value]="value()" [min]="min()" [max]="max()" [step]="step()" [disabled]="disabled()" (input)="onInput($event)" />`,
    host: { "[attr.id]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Slider implements AfterViewInit {
    private readonly lilyHost = inject(ElementRef);

    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });

    /** The id of the inner control, so a <label for> or lily-field inputId reaches it (the host gets none). */

    readonly id = input<string | undefined>(undefined);
    readonly className = input<string>("");
    /** Current value (two-way: [(value)]). */
    readonly value = model<number>(0);
    readonly min = input<number>(0);
    readonly max = input<number>(100);
    readonly step = input<number>(1);
    readonly disabled = input<boolean>(false);

    constructor() {
        restoreOnFormReset(this.value);
    }

    onInput(event: Event): void {
        this.value.set(Number((event.target as HTMLInputElement).value));
    }

    // After the view, so a <label for> or a wrapping <label> counts as a name too (tasks.md P85-T24).
    ngAfterViewInit(): void {
        const host: HTMLElement = this.lilyHost.nativeElement;
        warnMissingName(
            "Slider",
            this.label(),
            host.getAttribute("aria-label"),
            this.ariaLabelledby(),
            host.querySelector("input")?.labels?.length,
        );
    }
}
