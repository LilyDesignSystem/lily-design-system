import { ChangeDetectionStrategy, Component, input, OnInit } from "@angular/core";
import { warnMissingName } from "./dev-warning";

/**
 * ScrollArea — a scrollable container with custom scrollbar support
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `scroll-area` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-scroll-area",
    standalone: true,
    template: `<div class="scroll-area {{ className() }}" role="region" [attr.aria-label]="label() || ariaLabel() || null" [attr.aria-labelledby]="ariaLabelledby() || null"><ng-content /></div>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScrollArea implements OnInit {
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    readonly className = input<string>("");

    ngOnInit(): void {
        warnMissingName("ScrollArea", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
