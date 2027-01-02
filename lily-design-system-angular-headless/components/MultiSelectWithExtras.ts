import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    effect,
    input,
    model,
    viewChild,
    OnInit,
} from "@angular/core";
import { warnMissingName } from "./dev-warning";
import { restoreOnFormReset } from "./form-reset";
import { followOptions, showValues } from "./select-options";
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
      [attr.aria-label]="label() || ariaLabel() || null"
      [attr.name]="name()" [attr.form]="form()"
      [attr.id]="inputId() || null" [attr.aria-labelledby]="labelledBy() || ariaLabelledby() || null" [attr.aria-describedby]="ariaDescribedby() || null" [attr.aria-invalid]="ariaInvalid() ?? null" [attr.aria-errormessage]="ariaErrormessage() || null"
      [attr.size]="size() ?? null"
      [required]="required()"
      [disabled]="disabled()"
      (change)="onChange()"
    ><ng-content /></select>
    <ng-content select="[after]" />
  </div>`,
    host: {
        "[attr.aria-label]": "null",
        "[attr.aria-labelledby]": "null",
        "[attr.aria-describedby]": "null",
        "[attr.aria-invalid]": "null",
        "[attr.aria-errormessage]": "null",
    },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MultiSelectWithExtras implements OnInit {
    /** Accessible label, applied to the select's aria-label. */
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    /** The ids of the description and error text, written as `aria-describedby`; they go on the element inside. */
    readonly ariaDescribedby = input<string | undefined>(undefined, { alias: "aria-describedby" });
    /** `aria-invalid`, for an error found by a script or the server; it goes on the element inside. */
    readonly ariaInvalid = input<boolean | string | undefined>(undefined, {
        alias: "aria-invalid",
    });
    /** The id of the error message, written as `aria-errormessage`; it goes on the element inside. */
    readonly ariaErrormessage = input<string | undefined>(undefined, {
        alias: "aria-errormessage",
    });
    /** The id of the inner control, for a <label for> such as Field's; a visible label then names it, and label is optional (tasks.md P85-T24). */
    readonly inputId = input<string | undefined>();
    readonly name = input<string | undefined>();
    readonly form = input<string | undefined>();
    /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
    readonly labelledBy = input<string | undefined>();
    readonly className = input<string>("");
    /** Bindable selected option values. */
    readonly value = model<string[]>([]);
    readonly size = input<number | undefined>(undefined);
    readonly required = input<boolean>(false);
    readonly disabled = input<boolean>(false);

    private readonly select = viewChild.required<ElementRef<HTMLSelectElement>>("select");

    constructor() {
        restoreOnFormReset(this.value, 0, this.form);
        followOptions((select) => showValues(select, this.value()));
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
        warnMissingName(
            "MultiSelectWithExtras",
            this.label(),
            this.ariaLabel(),
            this.inputId(),
            this.labelledBy(),
            this.ariaLabelledby(),
        );
    }
}
