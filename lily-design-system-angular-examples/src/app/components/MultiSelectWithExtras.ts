import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    effect,
    input,
    model,
    viewChild,
    OnInit,
    inject,
} from "@angular/core";
import { warnMissingName } from "./dev-warning";
import { restoreOnFormReset } from "./form-reset";
import { provideFormValue } from "./form-value";

/**
 * MultiSelectWithExtras — a multiple-choice select with additional features like search, groups, or selected-value chips
 *
 * Headless Angular component. A wrapper `<div class="multi-select-with-extras">`
 * around a native `<select multiple>` (aria-label on the select). Slots:
 * `<ng-container before>` content before the select (attribute `before`),
 * `after` content after it, and default content (options) inside it.
 * `value` is a bindable string[]. Ships zero CSS.
 *
 * Deviation from the Svelte canonical: Svelte before/after are snippets;
 * Angular uses content projection with `select="[before]"` / `select="[after]"`.
 * No rest-props spread: attributes land on the `<lily-...>` host.
 */
@Component({
    selector: "lily-multi-select-with-extras",
    providers: [provideFormValue(() => MultiSelectWithExtras, "value")],
    standalone: true,
    template: `<div class="multi-select-with-extras {{ className() }}">
    <ng-content select="[before]" />
    <select
      #select
      multiple
      [attr.aria-label]="label() || null"
      [attr.aria-labelledby]="ariaLabelledby() || null"
      [attr.size]="size() ?? null"
      [required]="required()"
      [disabled]="disabled()"
      (change)="onChange()"
    ><ng-content /></select>
    <ng-content select="[after]" />
  </div>`,
    host: { "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MultiSelectWithExtras implements OnInit {
    private readonly lilyHost = inject(ElementRef);

    /** Accessible label, applied to the select's aria-label. */
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    readonly className = input<string>("");
    /** Bindable selected option values. */
    readonly value = model<string[]>([]);
    readonly size = input<number | undefined>(undefined);
    readonly required = input<boolean>(false);
    readonly disabled = input<boolean>(false);

    private readonly select = viewChild.required<ElementRef<HTMLSelectElement>>("select");

    constructor() {
        restoreOnFormReset(this.value);
        effect(() => {
            const selected = this.value();
            for (const option of Array.from(this.select().nativeElement.options)) {
                option.selected = selected.includes(option.value);
            }
        });
    }

    protected onChange(): void {
        this.value.set(Array.from(this.select().nativeElement.selectedOptions).map((o) => o.value));
    }

    ngOnInit(): void {
        const host: HTMLElement = this.lilyHost.nativeElement;
        warnMissingName(
            "MultiSelectWithExtras",
            this.label(),
            host.getAttribute("aria-label"),
            this.ariaLabelledby(),
        );
    }
}
