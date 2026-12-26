import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    afterNextRender,
    afterRenderEffect,
    effect,
    input,
    model,
    signal,
    untracked,
    viewChild,
} from "@angular/core";
import {
    type CurrencyDraft,
    formatAmountText,
    readCurrencyText,
    refreshCurrencyDraft,
    watchAmountRange,
} from "./amount-text";
import { restoreOnFormReset } from "./form-reset";
import { provideFormValue } from "./form-value";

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
 *   min, max     — number, optional. Limits, never clamping: an amount beyond one sets data-amount-out-of-range to
 *                  "min" or "max" and keeps its value (tasks.md P65-T18).
 *   minError, maxError — string, optional. Your words for that; with them the input is invalid and the form does not
 *                  submit.
 *   required, disabled — boolean, default false.
 *   ...host-element attributes — spread onto the <input>.
 *
 * Claude rules:
 *   - Headless: no CSS, no styles; no locale formatting baked in
 *   - Never default currencyCode (AGENTS/internationalization.md)
 */
@Component({
    selector: "lily-currency-input",
    providers: [provideFormValue(() => CurrencyInput, "value")],
    standalone: true,
    template: `<input
      #field
      [attr.id]="id() ?? null"
      class="currency-input {{ className() }}"
      type="text"
      inputmode="decimal"
      [attr.aria-label]="label() || ariaLabel() || null"
      [attr.aria-labelledby]="ariaLabelledby() || null" [attr.aria-describedby]="ariaDescribedby() || null" [attr.aria-invalid]="ariaInvalid() ?? null"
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
    host: {
        "[attr.id]": "null",
        "[attr.aria-label]": "null",
        "[attr.aria-describedby]": "null",
        "[attr.aria-invalid]": "null",
        "[attr.aria-labelledby]": "null",
    },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CurrencyInput {
    /** Accessible label, applied to aria-label; optional when a <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). */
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
    /** The consumer's words for an amount below min; with them the form does not submit. */
    readonly minError = input<string | undefined>(undefined);
    /** The same for an amount above max. */
    readonly maxError = input<string | undefined>(undefined);
    private readonly field = viewChild.required<ElementRef<HTMLInputElement>>("field");
    /** Bindable input value: the text as typed. */
    readonly value = model<string>("");
    /** The locale whose separators the text is read with; optional (P54-T2). */
    readonly locale = input<string | undefined>(undefined);
    /** The text read as an amount: undefined when empty or unreadable. */
    readonly amount = model<number | undefined>(undefined);
    /** Why the text could not be read, for data-amount-invalid. */
    protected readonly invalid = signal<"not-a-number" | "decimals" | undefined>(undefined);

    private readonly draft = signal<CurrencyDraft | undefined>(undefined);

    protected read(text: string): void {
        this.draft.set({ text, locale: this.locale() });
        this.value.set(text);
        this.updateAmount(text);
    }

    private updateAmount(text: string): void {
        const next = readCurrencyText(text, this.locale(), this.currencyCode());
        this.invalid.set(next.invalid);
        this.amount.set(next.value);
    }
    /** Whether the input is required for form submission. */
    readonly required = input<boolean>(false);
    /** Whether the input is disabled. */
    readonly disabled = input<boolean>(false);

    constructor() {
        let initialLocale: string | undefined;
        afterNextRender(() => {
            initialLocale = this.locale();
        });
        restoreOnFormReset(
            this.value,
            0,
            undefined,
            () => {
                this.draft.set(undefined);
                this.updateAmount(this.value() ?? "");
            },
            (text) => {
                if (!text || initialLocale === this.locale()) return text;
                const { value } = readCurrencyText(text, initialLocale, this.currencyCode());
                return value === undefined ? text : formatAmountText(value, this.locale());
            },
        );
        let last: { text: string; locale: string | undefined; code: string } | undefined;
        effect(() => {
            const text = this.value() ?? "";
            const locale = this.locale();
            const code = this.currencyCode();
            const draft = untracked(this.draft);
            if (draft && draft.text !== text) {
                // New text from the consumer already belongs to the new locale.
                this.draft.set(undefined);
                this.updateAmount(text);
            } else if (last && (locale !== last.locale || code !== last.code)) {
                if (draft) {
                    const next = refreshCurrencyDraft(draft, locale, code);
                    this.draft.set(next);
                    this.value.set(next.text);
                    this.invalid.set(next.invalid);
                    this.amount.set(next.value);
                } else if (text === last.text && locale !== last.locale) {
                    const { value } = readCurrencyText(text, last.locale, code);
                    if (value !== undefined) this.value.set(formatAmountText(value, locale));
                }
            }
            last = { text: untracked(this.value) ?? "", locale, code };
        });
        // After the DOM has the text, and again when it or a limit changes.
        afterRenderEffect((onCleanup) => {
            this.value();
            const draft = this.draft();
            const range = {
                locale: draft ? draft.locale : this.locale(),
                min: this.min(),
                max: this.max(),
                minError: this.minError(),
                maxError: this.maxError(),
            };
            onCleanup(watchAmountRange(this.field().nativeElement, range));
        });
    }
}
