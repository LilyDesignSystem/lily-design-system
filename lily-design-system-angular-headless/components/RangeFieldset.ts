import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    OnInit,
    afterRenderEffect,
    computed,
    input,
    model,
    output,
    viewChild,
} from "@angular/core";
import { rangeLimits, rangePair, nativeRangePair } from "./range-value";
import { restoreOnOwnFormReset } from "./form-reset";
import { warnMissingName, warnMissingProp } from "./dev-warning";

/**
 * RangeFieldset — a two-thumb range <fieldset><legend><input type="range"> x2
 *
 * Headless Angular component. A `<fieldset class="range-fieldset">` with a visible
 * `<legend>` and two native range inputs on one scale, for the minimum and the maximum of a
 * span of values. The thumbs cannot cross: a thumb moved past the other stops where the
 * other is. Each input is its own form field, and a form reset puts both back
 * (tasks.md P34-T1). Keyboard: native range keys on each thumb. Ships zero CSS.
 */
@Component({
    selector: "lily-range-fieldset",
    standalone: true,
    template: `<fieldset class="range-fieldset {{ className() }}" [disabled]="disabled()">
    <legend class="range-fieldset-legend">{{ legend() }}</legend>
    <input
      #lower
      class="range-fieldset-minimum"
      type="range"
      [attr.aria-label]="minimumLabel() || null"
      [attr.name]="minimumName() || null"
      [attr.form]="form() ?? null"
      [min]="limits().min"
      [max]="limits().max"
      [step]="step()"
      [attr.value]="initialMinimum"
      [value]="pair().low"
      (input)="move('lower')"
    />
    <input
      #upper
      class="range-fieldset-maximum"
      type="range"
      [attr.aria-label]="maximumLabel() || null"
      [attr.name]="maximumName() || null"
      [attr.form]="form() ?? null"
      [min]="limits().min"
      [max]="limits().max"
      [step]="step()"
      [attr.value]="initialMaximum"
      [value]="pair().high"
      (input)="move('upper')"
    />
  </fieldset>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RangeFieldset implements OnInit {
    /** Visible name of the whole range. */
    readonly legend = input<string>("");
    /** Accessible name of the lower thumb. */
    readonly minimumLabel = input<string>("");
    /** Accessible name of the upper thumb. */
    readonly maximumLabel = input<string>("");
    /** Lowest value either thumb can take. */
    readonly min = input<number>(0);
    /** Highest value either thumb can take. */
    readonly max = input<number>(100);
    /** Increment of both thumbs. */
    readonly step = input<number>(1);
    /** Lower value; defaults to min. Bindable. */
    readonly minimum = model<number | undefined>(undefined);
    /** Upper value; defaults to max. Bindable. */
    readonly maximum = model<number | undefined>(undefined);
    /** Form field name of the lower value. */
    readonly minimumName = input<string>("");
    /** Form field name of the upper value. */
    readonly maximumName = input<string>("");
    /** Form id for both thumbs when the group is outside its form. */
    readonly form = input<string>();
    /** Disables both thumbs. */
    readonly disabled = input<boolean>(false);
    /** Extra CSS classes appended to the base class. */
    readonly className = input<string>("");
    /** Either value changed: [minimum, maximum]. */
    readonly change = output<[number, number]>();

    protected readonly limits = computed(() => rangeLimits(this.min(), this.max()));
    protected readonly pair = computed(() =>
        rangePair(
            this.minimum() ?? this.limits().min,
            this.maximum() ?? this.limits().max,
            this.limits(),
        ),
    );
    protected initialMinimum = 0;
    protected initialMaximum = 100;

    private readonly lower = viewChild.required<ElementRef<HTMLInputElement>>("lower");
    private readonly upper = viewChild.required<ElementRef<HTMLInputElement>>("upper");

    constructor() {
        restoreOnOwnFormReset(
            () => {
                this.form();
                return this.lower().nativeElement.form;
            },
            () => {
                this.minimum.set(this.lower().nativeElement.valueAsNumber);
                this.maximum.set(this.upper().nativeElement.valueAsNumber);
            },
        );
        afterRenderEffect(() => {
            this.step();
            const { low, high } = this.pair();
            nativeRangePair(
                this.lower().nativeElement,
                this.upper().nativeElement,
                low,
                high,
                this.limits(),
            );
        });
    }

    ngOnInit(): void {
        this.initialMinimum = this.pair().low;
        this.initialMaximum = this.pair().high;
        warnMissingProp(
            "RangeFieldset",
            "legend",
            this.legend(),
            "The group of thumbs has no visible name.",
        );
        warnMissingName("RangeFieldset minimum", this.minimumLabel());
        warnMissingName("RangeFieldset maximum", this.maximumLabel());
    }

    protected move(which: "lower" | "upper"): void {
        const low = this.lower().nativeElement;
        const high = this.upper().nativeElement;
        if ((which === "lower" ? low : high).matches(":disabled")) return;
        if (which === "lower" && Number(low.value) > Number(high.value)) low.value = high.value;
        if (which === "upper" && Number(high.value) < Number(low.value)) high.value = low.value;
        this.minimum.set(Number(low.value));
        this.maximum.set(Number(high.value));
        this.change.emit([Number(low.value), Number(high.value)]);
    }
}
