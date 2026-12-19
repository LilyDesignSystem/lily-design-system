import { ChangeDetectionStrategy, Component, input, OnInit } from "@angular/core";
import { warnMissingName } from "./dev-warning";

/**
 * GoToTop — a link that returns users to the top of a long page
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `go-to-top` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-go-to-top",
    standalone: true,
    template: `<a class="go-to-top {{ className() }}" [attr.href]="href()" [attr.aria-label]="label() || ariaLabel() || null" [attr.aria-labelledby]="ariaLabelledby() || null"><ng-content /></a>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GoToTop implements OnInit {
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    /** Link target; the page's top anchor by default. */
    readonly href = input<string>("#top");
    readonly className = input<string>("");

    ngOnInit(): void {
        warnMissingName("GoToTop", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
