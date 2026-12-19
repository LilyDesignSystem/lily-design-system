import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    ElementRef,
    inject,
    input,
    model,
    type OnInit,
    viewChild,
} from "@angular/core";
import { warnMissingName } from "./dev-warning";

export type PageFeedbackAnswer = "yes" | "no";

/**
 * PageFeedback — a short question asking whether the page was useful, with yes and no buttons, then a thank-you or a follow-up.
 *
 * Answering sets `answer` (two-way: `[(answer)]`), hides the question and shows and focuses the matching response.
 * Project the question as content, and the responses as elements with the `yesResponse` and `noResponse`
 * attributes. It sends nothing. See components/page-feedback/AGENTS.md.
 */
@Component({
    selector: "lily-page-feedback",
    standalone: true,
    template: `<section
        class="page-feedback {{ className() }}"
        [attr.aria-label]="label() || ariaLabel() || null"
        [attr.aria-labelledby]="ariaLabelledby() || null"
        [attr.data-answer]="answer() ?? null"
    >
        <div class="page-feedback-question" [hidden]="answer() !== undefined">
            <ng-content />
            <div class="page-feedback-actions">
                <button type="button" class="page-feedback-yes" (click)="choose('yes')">{{ yesLabel() }}</button>
                <button type="button" class="page-feedback-no" (click)="choose('no')">{{ noLabel() }}</button>
            </div>
        </div>
        <div #yes class="page-feedback-yes-response" tabindex="-1" [hidden]="answer() !== 'yes'">
            <ng-content select="[yesResponse]" />
        </div>
        <div #no class="page-feedback-no-response" tabindex="-1" [hidden]="answer() !== 'no'">
            <ng-content select="[noResponse]" />
        </div>
    </section>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageFeedback implements OnInit {
    /** The region's name. */
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    /** The yes button's text. */
    readonly yesLabel = input<string>("");
    /** The no button's text. */
    readonly noLabel = input<string>("");
    readonly className = input<string>("");
    /** The answer given. Two-way: [(answer)]. */
    readonly answer = model<PageFeedbackAnswer | undefined>(undefined);

    private readonly yesEl = viewChild.required<ElementRef<HTMLElement>>("yes");
    private readonly noEl = viewChild.required<ElementRef<HTMLElement>>("no");
    private readonly changes = inject(ChangeDetectorRef);

    ngOnInit(): void {
        warnMissingName("PageFeedback", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }

    choose(next: PageFeedbackAnswer): void {
        this.answer.set(next);
        // Show the response now, so it can take focus.
        this.changes.detectChanges();
        (next === "yes" ? this.yesEl() : this.noEl()).nativeElement.focus();
    }
}
