import { ChangeDetectionStrategy, Component, OnInit, computed, input, model } from "@angular/core";
import { warnMissingName } from "./dev-warning";
import { restoreRadiosOnFormReset } from "./form-reset";
import { ratingDescription } from "./rating-scale";
import { provideFormValue } from "./form-value";

let nextId = 0;

/**
 * NumericRatingScalePicker: a 0 to 10 rating such as a numeric pain rating scale (spec/healthcare-ui item 12). A fieldset
 * named by its legend, one native radio per number, the consumer's anchor words linked to the end radios. `value` is a
 * two-way model. Props: NumericRatingScalePicker.md.
 */
@Component({
    selector: "lily-numeric-rating-scale-picker",
    providers: [provideFormValue(() => NumericRatingScalePicker, "value")],
    standalone: true,
    template: `<fieldset class="numeric-rating-scale-picker {{ className() }}" [attr.form]="form() ?? null" [attr.aria-label]="ariaLabel() || null" [attr.aria-labelledby]="ariaLabelledby() || null"><legend class="numeric-rating-scale-picker-legend">{{ label() }}</legend>@if (minLabel()) {<span class="numeric-rating-scale-picker-min-label" [id]="id + '-min'">{{ minLabel() }}</span>}<span class="numeric-rating-scale-picker-options">@for (step of steps(); track step; let i = $index, last = $last) {<label class="numeric-rating-scale-picker-option"><input type="radio" [attr.form]="form() ?? null" [name]="name()" [value]="'' + step" [checked]="value() === '' + step" [required]="required() && i === 0" [attr.aria-describedby]="description(id, i === 0, last, minLabel(), maxLabel())" (change)="takeReset(); value.set('' + step)" /> {{ step }}</label>}</span>@if (maxLabel()) {<span class="numeric-rating-scale-picker-max-label" [id]="id + '-max'">{{ maxLabel() }}</span>}</fieldset>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NumericRatingScalePicker implements OnInit {
    /** The question, rendered as the legend. */
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    readonly className = input<string>("");
    readonly min = input<number>(0);
    readonly max = input<number>(10);
    readonly minLabel = input<string>("");
    readonly maxLabel = input<string>("");
    readonly name = input<string>("rating");
    /** Id of the form that receives the chosen rating. */
    readonly form = input<string>();
    readonly required = input<boolean>(false);
    readonly value = model<string>("");
    protected readonly takeReset = restoreRadiosOnFormReset(this.value, this.form);
    protected readonly description = ratingDescription;
    protected readonly id = `numeric-rating-scale-picker-${++nextId}`;
    protected readonly steps = computed(() =>
        Array.from({ length: Math.max(0, this.max() - this.min() + 1) }, (_, i) => this.min() + i),
    );

    ngOnInit(): void {
        warnMissingName(
            "NumericRatingScalePicker",
            this.label(),
            this.ariaLabel(),
            this.ariaLabelledby(),
        );
    }
}
