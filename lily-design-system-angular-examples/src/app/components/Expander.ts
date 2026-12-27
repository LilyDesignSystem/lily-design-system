import {
    afterNextRender,
    ChangeDetectionStrategy,
    Component,
    contentChild,
    effect,
    ElementRef,
    inject,
    Injector,
    input,
    model,
    OnInit,
    TemplateRef,
    untracked,
    viewChild,
} from "@angular/core";
import { NgTemplateOutlet } from "@angular/common";
import { warnMissingName } from "./dev-warning";

let nextId = 0;

// The controls focusOnOpen looks for, in order (tasks.md P85-T7).
const FOCUSABLE =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Expander — a control that expands to reveal more content
 *
 * Headless Angular component: a button with aria-expanded and aria-controls, and a labelled region that exists only
 * while expanded. `[(expanded)]` is two-way. Use `lily-details` for the native version. Ships zero CSS.
 *
 * `<ng-template #trigger>` is the button's content in place of `label` (phrasing content only, no controls; its text is
 * the button's name), and `<ng-template #actions>` holds controls beside the button, never inside it, in
 * `.expander-actions`. `[region]="false"` leaves the content unnamed when it names itself, such as a fieldset.
 */
@Component({
    selector: "lily-expander",
    standalone: true,
    imports: [NgTemplateOutlet],
    template: `<div class="expander {{ className() }}">
        <button
            type="button"
            class="expander-trigger"
            [attr.aria-expanded]="expanded()"
            [attr.aria-labelledby]="label() ? null : ariaLabelledby() || null"
            #button
            [attr.aria-controls]="expanded() ? contentId : null"
            (click)="expanded.set(!expanded())"
        >
            @if (triggerTemplate(); as summary) {
                <ng-container [ngTemplateOutlet]="summary" />
            } @else {
                {{ label() }}
            }
        </button>
        @if (actionsTemplate(); as actions) {
            <div class="expander-actions"><ng-container [ngTemplateOutlet]="actions" /></div>
        }
        @if (expanded()) {
            <div #content class="expander-content" [attr.id]="contentId" [attr.role]="region() ? 'region' : null" [attr.aria-label]="(region() && (label() || ariaLabel())) || null" [attr.aria-labelledby]="(region() && ariaLabelledby()) || null">
                <ng-content />
            </div>
        }
    </div>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Expander implements OnInit {
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    readonly expanded = model<boolean>(false);
    /** On opening, move focus to the first control in the region (tasks.md P85-T7). */
    readonly focusOnOpen = input<boolean>(false);
    readonly className = input<string>("");
    /** Whether the content is a labelled role="region" (default); false when the content names itself. */
    readonly region = input<boolean>(true);

    protected readonly triggerTemplate = contentChild<TemplateRef<unknown>>("trigger");
    protected readonly actionsTemplate = contentChild<TemplateRef<unknown>>("actions");

    protected readonly contentId = `expander-${++nextId}`;

    private readonly injector = inject(Injector);
    private readonly button = viewChild<ElementRef<HTMLButtonElement>>("button");
    private readonly content = viewChild<ElementRef<HTMLDivElement>>("content");
    private wasExpanded: boolean | undefined;

    // Focus (tasks.md P85-T7). This effect runs before the view drops the region, so it can see focus inside it, which
    // would fall to the body: it returns to the trigger after the render. With focusOnOpen, opening moves focus to the
    // region's first control. The first run never moves focus.
    constructor() {
        effect(() => {
            const now = this.expanded();
            const was = this.wasExpanded;
            this.wasExpanded = now;
            if (was === undefined || was === now) return;
            untracked(() => {
                const content = this.content()?.nativeElement;
                const returnFocus = !now && !!content?.contains(document.activeElement);
                const focusFirst = now && this.focusOnOpen();
                if (!returnFocus && !focusFirst) return;
                afterNextRender(
                    () => {
                        if (returnFocus) this.button()?.nativeElement.focus();
                        else
                            this.content()
                                ?.nativeElement.querySelector<HTMLElement>(FOCUSABLE)
                                ?.focus();
                    },
                    { injector: this.injector },
                );
            });
        });
    }

    ngOnInit(): void {
        warnMissingName("Expander", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
