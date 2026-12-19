import { ChangeDetectionStrategy, Component, input, OnInit } from "@angular/core";
import { warnMissingName } from "./dev-warning";

/**
 * SharePage — a component for sharing the page on social media
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `share-page` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-share-page",
    standalone: true,
    template: `<div class="share-page {{ className() }}" role="group" [attr.aria-label]="label() || ariaLabel() || null" [attr.aria-labelledby]="ariaLabelledby() || null"><ng-content /></div>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SharePage implements OnInit {
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    readonly className = input<string>("");

    ngOnInit(): void {
        warnMissingName("SharePage", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
