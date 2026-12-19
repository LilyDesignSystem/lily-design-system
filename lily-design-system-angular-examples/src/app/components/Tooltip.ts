import {
    afterRenderEffect,
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    input,
    OnInit,
    signal,
    viewChild,
} from "@angular/core";
import { syncPopover } from "./Popover";
import { warnMissingName, warnMissingProp } from "./dev-warning";
import { tooltipTrigger } from "./tooltip-trigger";

/**
 * Tooltip — a small popup showing descriptive text on hover or focus
 *
 * Headless Angular component: `label` is its text. Always rendered with `popover="manual"` and shown while `visible`. The
 * consumer's trigger sets `visible` on hover and focus, and points `aria-describedby` at `id`. Ships zero CSS.
 */
@Component({
    selector: "lily-tooltip",
    standalone: true,
    template: `<div
        class="tooltip {{ className() }}"
        role="tooltip"
        [attr.aria-label]="ariaLabel() || null" [attr.aria-labelledby]="ariaLabelledby() || null"
        #panel
        popover="manual"
        [attr.id]="id() || null"
    >{{ label() }}</div>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Tooltip implements OnInit {
    private readonly panel = viewChild<ElementRef<HTMLElement>>("panel");

    private readonly syncPanel = afterRenderEffect(() => {
        const el = this.panel()?.nativeElement;
        if (el)
            syncPopover(el, this.trigger() || this.triggerId() ? this.triggered() : this.visible());
    });
    private readonly triggered = signal(false);
    private readonly attachTrigger = afterRenderEffect((onCleanup) => {
        const trigger = this.trigger();
        const id = this.triggerId();
        const panel = this.panel()?.nativeElement;
        if ((!trigger && !id) || !panel) return;
        const target = trigger ?? document.getElementById(id);
        if (!target) {
            warnMissingProp(
                "Tooltip",
                "trigger element",
                undefined,
                `Nothing has the id "${id}", so it never shows.`,
            );
            return;
        }
        const controller = tooltipTrigger(target, panel, {
            onChange: (next) => this.triggered.set(next),
        });
        onCleanup(() => {
            controller.destroy();
            this.triggered.set(false);
        });
    });
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    readonly visible = input<boolean>(false);
    readonly id = input<string>("");
    /** Id of the trigger. When set, the tooltip shows on its hover and keyboard focus, Escape dismisses it, and visible is not read. */
    readonly triggerId = input<string>("");
    /**
     * The trigger element itself, instead of its id: for a trigger with no id, in a portal or a shadow root. It wins over
     * `triggerId`; the tooltip wires to it once it is set, such as from a template variable (tasks.md P85-T10).
     */
    readonly trigger = input<HTMLElement | null | undefined>(undefined);
    readonly className = input<string>("");

    ngOnInit(): void {
        warnMissingName("Tooltip", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
