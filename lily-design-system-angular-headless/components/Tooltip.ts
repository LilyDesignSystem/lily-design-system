import {
    afterNextRender,
    afterRenderEffect,
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    inject,
    input,
    OnInit,
    signal,
    viewChild,
} from "@angular/core";
import { syncPopover } from "./Popover";
import { warnMissingName, warnMissingProp } from "./dev-warning";
import { tooltipTrigger, type TooltipTriggerController } from "./tooltip-trigger";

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
        #panel
        popover="manual"
        [attr.id]="id() || null"
    >{{ label() }}</div>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Tooltip implements OnInit {
    private readonly lilyHost = inject(ElementRef);
    private readonly panel = viewChild<ElementRef<HTMLElement>>("panel");

    private readonly syncPanel = afterRenderEffect(() => {
        const el = this.panel()?.nativeElement;
        if (el) syncPopover(el, this.triggerId() ? this.triggered() : this.visible());
    });
    private readonly triggered = signal(false);
    private controller: TooltipTriggerController | undefined;
    private readonly attachTrigger = afterNextRender(() => {
        const id = this.triggerId();
        const panel = this.panel()?.nativeElement;
        if (!id || !panel) return;
        const trigger = document.getElementById(id);
        if (!trigger) {
            warnMissingProp(
                "Tooltip",
                "trigger element",
                undefined,
                `Nothing has the id "${id}", so it never shows.`,
            );
            return;
        }
        this.controller = tooltipTrigger(trigger, panel, {
            onChange: (next) => this.triggered.set(next),
        });
    });
    private readonly detach = inject(DestroyRef).onDestroy(() => this.controller?.destroy());
    readonly label = input<string>("");
    readonly visible = input<boolean>(false);
    readonly id = input<string>("");
    /** Id of the trigger. When set, the tooltip shows on its hover and keyboard focus, Escape dismisses it, and visible is not read. */
    readonly triggerId = input<string>("");
    readonly className = input<string>("");

    ngOnInit(): void {
        const host: HTMLElement = this.lilyHost.nativeElement;
        warnMissingName(
            "Tooltip",
            this.label(),
            host.getAttribute("aria-label"),
            host.getAttribute("aria-labelledby"),
        );
    }
}
