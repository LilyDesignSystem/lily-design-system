import {
    afterRenderEffect,
    computed,
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    OnInit,
    inject,
    input,
    model,
    output,
} from "@angular/core";
import { attachSplitter, splitterPosition, splitterValue } from "./widget-keys";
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
    [attr.aria-valuenow]="position()"
    [attr.aria-valuemin]="min()"
    [attr.aria-valuemax]="max()"
  ></div>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Splitter implements OnInit {
    private readonly keysHost = inject(ElementRef);

    readonly orientation = input<"horizontal" | "vertical">("vertical");
    /** Position. Two-way bindable. */
    readonly value = model<number>(50);
    readonly min = input<number>(0);
    readonly max = input<number>(100);
    /** How far one arrow press moves it; Shift moves ten. Read when the keys attach. */
    readonly step = input<number>(1);
    /**
     * Pixels per unit. With it a drag is relative to where it was pressed, so pressing does not jump; with 1 the value is in
     * CSS pixels. Without it the value is the pointer's place across the parent, as a percentage (tasks.md P85-T9).
     */
    readonly unitSize = input<number | undefined>(undefined);
    /**
     * The settled position: once per key press that moves it, once at the end of a pointer drag (pointerup,
     * pointercancel or lost capture). The place to save the layout (tasks.md P85-T9).
     */
    readonly commit = output<number>();

    protected readonly position = computed(() =>
        splitterValue(this.value(), this.min(), this.max()),
    );

    // A value set from outside moves the position too.
    private readonly syncPosition = afterRenderEffect(() => {
        const position = splitterPosition(this.position(), this.unitSize());
        this.keysHost.nativeElement
            .querySelector(".splitter")
            .style.setProperty("--splitter-position", position);
    });

    private readonly bindInput = afterRenderEffect((onCleanup) => {
        const separator = this.keysHost.nativeElement.querySelector(".splitter");
        onCleanup(
            attachSplitter(separator, {
                step: this.step(),
                unitSize: this.unitSize(),
                onChange: (next) => this.value.set(next),
                onCommit: (next) => this.commit.emit(next),
            }),
        );
    });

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
