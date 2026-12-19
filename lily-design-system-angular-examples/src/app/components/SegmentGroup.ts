import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    OnInit,
    inject,
    input,
} from "@angular/core";
import { attachRadioGroup } from "./widget-keys";
import { warnMissingName } from "./dev-warning";

/**
 * SegmentGroup — a group of mutually exclusive segment options
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `segment-group` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-segment-group",
    standalone: true,
    template: `<div class="segment-group {{ className() }}" role="radiogroup" [attr.aria-label]="label() || ariaLabel() || null" [attr.aria-labelledby]="ariaLabelledby() || null"><ng-content /></div>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SegmentGroup implements OnInit {
    private readonly keysHost = inject(ElementRef);
    private readonly keysDestroy = inject(DestroyRef);

    ngAfterViewInit(): void {
        const root = this.keysHost.nativeElement.querySelector(".segment-group");
        this.keysDestroy.onDestroy(attachRadioGroup(root));
    }

    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    readonly className = input<string>("");

    ngOnInit(): void {
        warnMissingName("SegmentGroup", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
