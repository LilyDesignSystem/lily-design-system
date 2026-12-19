import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    OnInit,
    inject,
    input,
    model,
    output,
} from "@angular/core";
import { attachSplitter } from "./widget-keys";
import { warnMissingName } from "./dev-warning";

/**
 * Splitter — a draggable divider for resizing adjacent panels
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `splitter` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-splitter",
    standalone: true,
    template: `<div
    class="splitter {{ className() }}"
    role="separator"
    tabindex="0"
    [attr.aria-label]="label() || ariaLabel() || null"
    [attr.aria-labelledby]="ariaLabelledby() || null"
    [attr.aria-orientation]="orientation()"
    [attr.aria-valuenow]="value()"
    [attr.aria-valuemin]="min()"
    [attr.aria-valuemax]="max()"
  ></div>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Splitter implements OnInit {
    private readonly keysHost = inject(ElementRef);
    private readonly keysDestroy = inject(DestroyRef);

    readonly orientation = input<"horizontal" | "vertical">("vertical");
    /** Position. Two-way bindable. */
    readonly value = model<number>(50);
    readonly min = input<number>(0);
    readonly max = input<number>(100);
    /** How far one arrow press moves it; Shift moves ten. Read when the keys attach. */
    readonly step = input<number>(1);
    /**
     * The settled position: once per key press that moves it, once at the end of a pointer drag (pointerup,
     * pointercancel or lost capture). The place to save the layout (tasks.md P85-T9).
     */
    readonly commit = output<number>();

    ngAfterViewInit(): void {
        const separator = this.keysHost.nativeElement.querySelector(".splitter");
        this.keysDestroy.onDestroy(
            attachSplitter(separator, {
                step: this.step(),
                onChange: (next) => this.value.set(next),
                onCommit: (next) => this.commit.emit(next),
            }),
        );
    }

    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    readonly className = input<string>("");

    ngOnInit(): void {
        warnMissingName("Splitter", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
