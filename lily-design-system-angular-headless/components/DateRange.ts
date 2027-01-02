import { LilyValue } from "./live-value";
import { ChangeDetectionStrategy, Component, input, model, OnInit } from "@angular/core";
import { warnMissingName } from "./dev-warning";
import { restoreOnFormReset } from "./form-reset";

/**
 * DateRange — paired start and end date inputs <fieldset><input type="date">
 *
 * Headless Angular component. Renders a semantic `<fieldset>` with the
 * kebab-case class hook `date-range` and the consumer-provided `className`,
 * holding two native `<input type="date">` elements (class `date-input`),
 * each with its own accessible name. Ships zero CSS.
 */
@Component({
    selector: "lily-date-range",
    standalone: true,
    imports: [LilyValue],
    template: `<fieldset class="date-range {{ className() }}" [attr.aria-label]="label() || ariaLabel() || null" [attr.aria-labelledby]="ariaLabelledby() || null">
    <input
      class="date-input"
      type="date"
      [attr.aria-label]="startLabel() || null"
      [lilyValue]="start()"
      (input)="start.set($any($event.target).value)"
    />
    <input
      class="date-input"
      type="date"
      [attr.aria-label]="endLabel() || null"
      [lilyValue]="end()"
      (input)="end.set($any($event.target).value)"
    />
  </fieldset>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DateRange implements OnInit {
    /** Accessible group label, applied to the fieldset via aria-label. */
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    /** Accessible label for the start date input. */
    readonly startLabel = input<string>("");
    /** Accessible label for the end date input. */
    readonly endLabel = input<string>("");
    /** Extra CSS classes appended to the base class. */
    readonly className = input<string>("");
    /** Start date, YYYY-MM-DD. Bindable. */
    readonly start = model<string>("");
    /** End date, YYYY-MM-DD. Bindable. */
    readonly end = model<string>("");

    constructor() {
        restoreOnFormReset(this.start, 0);
        restoreOnFormReset(this.end, 1);
    }

    ngOnInit(): void {
        warnMissingName("DateRange", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
