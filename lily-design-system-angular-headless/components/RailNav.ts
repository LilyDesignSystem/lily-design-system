import {
    afterRenderEffect,
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    input,
    model,
    OnInit,
    viewChild,
} from "@angular/core";
import { warnMissingName, warnMissingProp } from "./dev-warning";
import { revealWhenCompact } from "./tooltip-trigger";

/**
 * RailNav — a named navigation rail that folds to icons and expands again.
 *
 * The state is data-state for theme CSS; `expanded` is two-way bindable. Project the list of rail links, and optionally
 * an element with the `icon` attribute for the fold button.
 */
@Component({
    selector: "lily-rail-nav",
    standalone: true,
    template: `<nav
        class="rail-nav {{ className() }}"
        [attr.aria-label]="label() || null"
        [attr.data-state]="expanded() ? 'expanded' : 'compact'"
    >
        @if (collapsible()) {
            <button #button type="button" class="rail-nav-toggle" (click)="expanded.set(!expanded())">
                <span class="rail-nav-toggle-icon" aria-hidden="true"><ng-content select="[icon]" /></span>
                <span class="rail-nav-toggle-label">{{ expanded() ? collapseLabel() : expandLabel() }}</span>
            </button>
            <div #tip class="tooltip rail-nav-tooltip" popover="manual" aria-hidden="true">
                {{ expanded() ? collapseLabel() : expandLabel() }}
            </div>
        }
        <ng-content />
    </nav>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RailNav implements OnInit {
    readonly label = input<string>("");
    readonly expanded = model<boolean>(true);
    readonly collapsible = input<boolean>(true);
    readonly expandLabel = input<string>("");
    readonly collapseLabel = input<string>("");
    readonly className = input<string>("");

    private readonly button = viewChild<ElementRef<HTMLElement>>("button");
    private readonly tip = viewChild<ElementRef<HTMLElement>>("tip");
    private readonly wire = afterRenderEffect((onCleanup) => {
        const button = this.button()?.nativeElement;
        const tip = this.tip()?.nativeElement;
        if (!button || !tip) return;
        const wired = revealWhenCompact(button, tip);
        onCleanup(() => wired.destroy());
    });

    ngOnInit(): void {
        warnMissingName("RailNav", this.label());
        if (!this.collapsible()) return;
        const why = "The fold button has no name in that state (WCAG 4.1.2).";
        warnMissingProp("RailNav", "expandLabel", this.expandLabel(), why);
        warnMissingProp("RailNav", "collapseLabel", this.collapseLabel(), why);
    }
}
