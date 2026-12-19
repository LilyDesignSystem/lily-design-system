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

export type CookieDecision = "accepted" | "rejected";

/**
 * CookieBanner — a labelled region that asks for consent to non-essential cookies, with accept and reject as equal
 * buttons. A choice sets `decision` (two-way: `[(decision)]`), hides the question and shows and focuses the matching
 * confirmation. Project the question as content, and the confirmations as elements with the `accepted` and
 * `rejected` attributes. It stores nothing and sets no cookie. See components/cookie-banner/AGENTS.md.
 */
@Component({
    selector: "lily-cookie-banner",
    standalone: true,
    template: `<section
        class="cookie-banner {{ className() }}"
        [attr.aria-label]="label() || ariaLabel() || null"
        [attr.aria-labelledby]="ariaLabelledby() || null"
        [attr.data-decision]="decision() ?? null"
        [hidden]="hidden()"
    >
        <div class="cookie-banner-question" [hidden]="decision() !== undefined">
            <ng-content />
            <div class="cookie-banner-actions">
                <button type="button" class="cookie-banner-accept" (click)="choose('accepted')">
                    {{ acceptLabel() }}
                </button>
                <button type="button" class="cookie-banner-reject" (click)="choose('rejected')">
                    {{ rejectLabel() }}
                </button>
            </div>
        </div>
        <div #accepted class="cookie-banner-accepted" tabindex="-1" [hidden]="decision() !== 'accepted'">
            <ng-content select="[accepted]" />
        </div>
        <div #rejected class="cookie-banner-rejected" tabindex="-1" [hidden]="decision() !== 'rejected'">
            <ng-content select="[rejected]" />
        </div>
        @if (hideLabel()) {
            <button
                type="button"
                class="cookie-banner-hide"
                [hidden]="decision() === undefined"
                (click)="hidden.set(true)"
            >
                {{ hideLabel() }}
            </button>
        }
    </section>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CookieBanner implements OnInit {
    /** The region's name. */
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    /** The accept button's text. */
    readonly acceptLabel = input<string>("");
    /** The reject button's text. */
    readonly rejectLabel = input<string>("");
    /** After a choice, a button with this text hides the banner. */
    readonly hideLabel = input<string>("");
    readonly className = input<string>("");
    /** The choice made in this banner. Two-way: [(decision)]. */
    readonly decision = model<CookieDecision | undefined>(undefined);
    /** The banner is hidden. Two-way: [(hidden)]. */
    readonly hidden = model<boolean>(false);

    private readonly acceptedEl = viewChild.required<ElementRef<HTMLElement>>("accepted");
    private readonly rejectedEl = viewChild.required<ElementRef<HTMLElement>>("rejected");

    private readonly changes = inject(ChangeDetectorRef);

    ngOnInit(): void {
        warnMissingName("CookieBanner", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }

    choose(next: CookieDecision): void {
        this.decision.set(next);
        // Show the confirmation now, so it can take focus.
        this.changes.detectChanges();
        (next === "accepted" ? this.acceptedEl() : this.rejectedEl()).nativeElement.focus();
    }
}
