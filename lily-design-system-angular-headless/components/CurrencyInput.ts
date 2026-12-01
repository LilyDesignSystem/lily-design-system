import { ChangeDetectionStrategy, Component, input, model, signal } from "@angular/core";
import { readCurrencyText } from "./amount-text";
import { restoreOnFormReset } from "./form-reset";

/**
 * CurrencyInput component
 *
 * A currency input rendered as a native <input type="text" inputmode="decimal">.
 * The component does not format the displayed value; formatting
 * (Intl.NumberFormat, separators, currency symbol placement) is the consumer's
 * responsibility. currencyCode is exposed as data-currency-code so the
 * consumer can pass it to Intl.NumberFormat. It is REQUIRED and never
 * defaulted: the component does not pick a currency.
 *
 * Props:
 *   class        — string, optional. CSS class name.
 *   label        — string, required. Accessible name via aria-label.
 *   value        — number | undefined, bindable. Parsed numeric value.
 *   currencyCode — string, required, no default. ISO 4217 currency code.
 *   locale       — string, optional. A BCP 47 locale: `amount` reads the text with its separators ("12,50" in fr-FR is
 *                  12.5) and no more decimals than the currency has. Without it, the text is read as a JavaScript number.
 *   amount       — number | undefined, bindable output. The text read as a number; undefined when empty or unreadable,
 *                  and then data-amount-invalid says "not-a-number" or "decimals" while `value` keeps the text (P54-T2).
 *   min, max     — number, optional. Constraints, not enforced clamping.
 *   required, disabled — boolean, default false.
 *   ...host-element attributes — spread onto the <input>.
 *
 * Claude rules:
 *   - Headless: no CSS, no styles; no locale formatting baked in
 *   - Never default currencyCode (AGENTS/internationalization.md)
 */
@Component({
    selector: "lily-currency-input",
    standalone: true,
    template: `<input
      [attr.id]="id() ?? null"
      class="currency-input {{ className() }}"
      type="text"
      inputmode="decimal"
      [attr.aria-label]="label() || null"
      [attr.data-currency-code]="currencyCode()"
      [attr.data-amount-invalid]="invalid() ?? null"
      autocomplete="off"
      [attr.min]="min() ?? null"
      [attr.max]="max() ?? null"
      [value]="value()"
      (input)="read($any($event.target).value)"
      [disabled]="disabled()"
      [required]="required()"
    />`,
    host: { "[attr.id]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CurrencyInput {
    /** Accessible label, applied to aria-label. */
    readonly label = input<string>("");
    /** The id of the inner control, so a <label for> or lily-field inputId reaches it (the host gets none). */
    readonly id = input<string | undefined>(undefined);
    /** ISO 4217 currency code. Required; never defaulted. */
    readonly currencyCode = input.required<string>();
    /** Extra CSS classes appended to the base class. */
    readonly className = input<string>("");
    /** Smallest amount. */
    readonly min = input<number | undefined>(undefined);
    /** Largest amount. */
    readonly max = input<number | undefined>(undefined);
    /** Bindable input value: the text as typed. */
    readonly value = model<string>("");
    /** The locale whose separators the text is read with; optional (P54-T2). */
    readonly locale = input<string | undefined>(undefined);
    /** The text read as an amount: undefined when empty or unreadable. */
    readonly amount = model<number | undefined>(undefined);
    /** Why the text could not be read, for data-amount-invalid. */
    protected readonly invalid = signal<"not-a-number" | "decimals" | undefined>(undefined);

    protected read(text: string): void {
        this.value.set(text);
        const next = readCurrencyText(text, this.locale(), this.currencyCode());
        this.invalid.set(next.invalid);
        this.amount.set(next.value);
    }
    /** Whether the input is required for form submission. */
    readonly required = input<boolean>(false);
    /** Whether the input is disabled. */
    readonly disabled = input<boolean>(false);

    constructor() {
        restoreOnFormReset(this.value);
    }
}
