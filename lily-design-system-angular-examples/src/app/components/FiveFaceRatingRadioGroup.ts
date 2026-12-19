import {
    ChangeDetectionStrategy,
    Component,
    input,
    ElementRef,
    AfterViewInit,
    inject,
} from "@angular/core";
import { warnMissingName } from "./dev-warning";

/**
 * FiveFaceRatingRadioGroup — a fieldset radio group for selecting a 1-5 satisfaction rating using face labels
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `five-face-rating-radio-group` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-five-face-rating-radio-group",
    standalone: true,
    template: `<fieldset class="five-face-rating-radio-group {{ className() }}" role="radiogroup" [attr.aria-label]="label() || null" [attr.aria-labelledby]="ariaLabelledby() || null"><ng-content /></fieldset>`,
    host: { "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FiveFaceRatingRadioGroup implements AfterViewInit {
    private readonly lilyHost = inject(ElementRef);

    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    readonly className = input<string>("");

    // After the view, so a <legend> written inside counts as a name too (tasks.md P85-T24).
    ngAfterViewInit(): void {
        const host: HTMLElement = this.lilyHost.nativeElement;
        warnMissingName(
            "FiveFaceRatingRadioGroup",
            this.label(),
            host.getAttribute("aria-label"),
            this.ariaLabelledby(),
            host.querySelector("fieldset > legend")?.textContent?.trim(),
        );
    }
}
