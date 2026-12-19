import {
    AfterViewInit,
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    input,
    ElementRef,
    OnInit,
    inject,
} from "@angular/core";
import { warnMissingName } from "./dev-warning";
import { attachTabs } from "./widget-keys";

/**
 * TabBar — a group of tabs for switching between content panels
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `tab-bar` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-tab-bar",
    standalone: true,
    template: `<div
    class="tab-bar {{ className() }}"
    role="tablist"
    [attr.aria-label]="label() || ariaLabel() || null"
    [attr.aria-labelledby]="ariaLabelledby() || null"
    [attr.aria-orientation]="orientation() ?? null"
  ><ng-content /></div>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TabBar implements OnInit, AfterViewInit {
    private readonly lilyHost = inject(ElementRef);
    private readonly keysDestroy = inject(DestroyRef);

    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    readonly className = input<string>("");
    /** "vertical" for a vertical tab bar: aria-orientation, and Up and Down move between tabs. */
    readonly orientation = input<"horizontal" | "vertical" | undefined>(undefined);

    // The keys are shared (tasks.md P50-T25): arrows swapped in right-to-left, Up and Down when aria-orientation is vertical, a disabled tab passed over.
    ngAfterViewInit(): void {
        const root = this.lilyHost.nativeElement.querySelector(".tab-bar");
        this.keysDestroy.onDestroy(attachTabs(root));
    }

    ngOnInit(): void {
        warnMissingName("TabBar", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
