import { cardName, cardIdentity, reasonChoices } from "./decision-card";
import { restoreOnOwnFormReset } from "./form-reset";
import {
    ChangeDetectionStrategy,
    Component,
    computed,
    effect,
    ElementRef,
    input,
    linkedSignal,
    output,
    viewChild,
} from "@angular/core";

export interface DecisionSupportSuggestion {
    id: string;
    label: string;
    isRecommended?: boolean;
}

/**
 * DecisionSupportCard: a clinical decision support card in the CDS Hooks shape (spec/healthcare-ui item 4). Not a live
 * region: whether a critical card interrupts is the consumer's choice. Outputs: suggestion (id), dismissed (reason).
 * Props and rules: DecisionSupportCard.md.
 */
@Component({
    selector: "lily-decision-support-card",
    standalone: true,
    template: `<div class="decision-support-card {{ className() }}" role="group" [attr.aria-label]="name() || null" [attr.data-indicator]="indicator()"><p class="decision-support-card-header"><span class="decision-support-card-indicator">{{ indicatorLabel() }}</span> <span class="decision-support-card-summary">{{ summary() }}</span></p><div class="decision-support-card-detail"><ng-content /></div><p class="decision-support-card-source">@if (sourceHref()) {<a [attr.href]="sourceHref()">{{ sourceLabel() }}</a>} @else {{{ sourceLabel() }}}</p>@if (suggestions().length) {<div class="decision-support-card-suggestions">@for (s of suggestions(); track s.id) {<button type="button" class="decision-support-card-suggestion" [attr.data-recommended]="s.isRecommended ? 'true' : null" (click)="suggestion.emit(s.id)">{{ s.label }}</button>}</div>}@if (links().length) {<ul class="decision-support-card-links">@for (link of links(); track link.href) {<li><a [attr.href]="link.href">{{ link.label }}</a></li>}</ul>}@if (dismissLabel()) {<form class="decision-support-card-override" novalidate (submit)="dismiss($event)">@if (overrideReasons().length) {<label class="decision-support-card-override-label">{{ overrideReasonLabel() }} <select #reasonSelect class="decision-support-card-override-reason" required [attr.aria-invalid]="invalid() ? 'true' : null" (change)="choose($any($event.target).value)"><option value="" [selected]="!chosen()">{{ overrideReasonPlaceholder() }}</option>@for (r of choices(); track r.code) {<option [value]="r.code" [selected]="r.code === chosen()">{{ r.display }}</option>}</select></label>}<button type="submit" class="decision-support-card-dismiss">{{ dismissLabel() }}</button></form>}</div>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DecisionSupportCard {
    readonly className = input<string>("");
    /** Which card this is, for example the CDS Hooks uuid with the patient's id. A new one, or without one a new summary, indicator or source, clears the chosen reason. */
    readonly cardId = input<string>("");
    /** The one-sentence summary; names the card. */
    readonly summary = input<string>("");
    readonly indicator = input<"info" | "warning" | "critical">("info");
    /** The indicator in words, so urgency is never colour alone. */
    readonly indicatorLabel = input<string>("");
    readonly sourceLabel = input<string>("");
    readonly sourceHref = input<string>("");
    readonly suggestions = input<DecisionSupportSuggestion[]>([]);
    readonly links = input<{ label: string; href: string }[]>([]);
    /** The dismiss button's text; no button without it. */
    readonly dismissLabel = input<string>("");
    /** When given, dismissing asks for one. */
    readonly overrideReasons = input<{ code: string; display: string }[]>([]);
    readonly overrideReasonLabel = input<string>("");
    readonly overrideReasonPlaceholder = input<string>("");
    readonly label = input<string>("");
    /** The chosen suggestion's id; the consumer applies it and enforces selectionBehavior. */
    readonly suggestion = output<string>();
    /** Emitted with the chosen reason's code (or undefined when no reasons are offered). */
    readonly dismissed = output<string | undefined>();

    protected readonly name = computed(() => cardName(this.label(), this.summary()));
    protected readonly choices = computed(() => reasonChoices(this.overrideReasons()));
    private readonly identity = computed(() =>
        this.dismissLabel() && this.overrideReasons().length
            ? cardIdentity(this.cardId(), this.summary(), this.indicator(), this.sourceLabel())
            : null,
    );
    protected readonly invalid = linkedSignal({ source: this.identity, computation: () => false });
    // Once a choice is removed, adding the same code later cannot revive it.
    protected readonly chosen = linkedSignal<{ identity: string | null; codes: string[] }, string>({
        source: () => ({
            identity: this.identity(),
            codes: this.choices().map((option) => option.code),
        }),
        computation: ({ identity, codes }, previous) =>
            identity && previous?.source.identity === identity && codes.includes(previous.value)
                ? previous.value
                : "",
    });
    private readonly reasonSelect = viewChild<ElementRef<HTMLSelectElement>>("reasonSelect");
    private readonly takeReset = restoreOnOwnFormReset(
        () => this.reasonSelect()?.nativeElement.form ?? null,
        () => {
            this.chosen.set("");
            this.invalid.set(false);
        },
    );

    constructor() {
        // Linked signals are lazy. When the picker is absent its bindings
        // cannot observe that the previous selection has expired.
        effect(() => {
            if (!this.dismissLabel() || !this.overrideReasons().length) {
                this.chosen.set("");
                this.invalid.set(false);
            }
        });
    }

    protected choose(value: string): void {
        this.takeReset();
        this.chosen.set(this.choices().some((r) => r.code === value) ? value : "");
        this.invalid.set(false);
    }

    protected dismiss(event: Event): void {
        event.preventDefault();
        if (this.takeReset()) this.chosen.set("");
        if (
            this.overrideReasons().length > 0 &&
            (!this.chosen() || this.reasonSelect()?.nativeElement.value !== this.chosen())
        ) {
            this.invalid.set(true);
            this.reasonSelect()?.nativeElement.focus();
            return;
        }
        this.invalid.set(false);
        this.dismissed.emit(this.chosen() || undefined);
    }
}
