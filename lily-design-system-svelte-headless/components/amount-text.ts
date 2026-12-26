/**
 * Reading a money amount as a person typed it, in their locale (tasks.md P54-T2). `currency-input` reads its text with
 * `Number`, so a decimal comma ("12,50") or a grouping separator reads as no value, the same as an empty field. This reads
 * the text with the locale's own separators, as `Intl.NumberFormat` writes them, and says why when it cannot: the caller
 * keeps the text on screen beside its own error words. Nothing is guessed: text that is not a number in that locale is
 * refused, never read some other way.
 *
 *   readAmount("12,50", "fr-FR", "EUR")   { kind: "amount", value: 12.5 }
 *   readAmount("1 234,5", "fr-FR", "EUR") { kind: "amount", value: 1234.5 }
 *   readAmount("12.50", "en-GB", "GBP")   { kind: "amount", value: 12.5 }
 *   readAmount("12,5", "ja-JP", "JPY")    { kind: "invalid", reason: "decimals" }   (JPY has no minor unit)
 *   readAmount("12,50", "en-GB", "GBP")   { kind: "invalid", reason: "not-a-number" }  (never 1250)
 *   readAmount("  ", "en-GB", "GBP")      { kind: "empty" }
 */
import { afterFieldReset } from "./after-form-reset.js";

export type AmountText =
    | { kind: "empty" }
    | { kind: "amount"; value: number }
    | { kind: "invalid"; reason: "not-a-number" | "decimals" };

type Separators = {
    group: string;
    decimal: string;
    /** Digits in the group next to the decimal mark, and in each group before it (3 and 2 in en-IN). */
    primary: number;
    secondary: number;
};

function separators(locale: string): Separators {
    // Nine digits and a decimal: every grouping shows, also where a four-digit number is not grouped (es-ES).
    const parts = new Intl.NumberFormat(locale).formatToParts(123456789.5);
    const of = (type: string) => parts.filter((p) => p.type === type).map((p) => p.value);
    const sizes = of("integer").map((digits) => Array.from(digits).length);
    const primary = sizes[sizes.length - 1];
    return {
        group: of("group")[0] ?? "",
        decimal: of("decimal")[0],
        primary,
        secondary: sizes.length > 2 ? sizes[sizes.length - 2] : primary,
    };
}

// The direction marks a formatter writes around a minus sign (ar, fa, he).
const MARKS = /[\u{61c}\u{200e}\u{200f}]/gu;

/** `text` with the digits the locale writes (Arabic, Bengali, Thai, …) as ASCII ones; ASCII digits stay. */
function asciiDigits(text: string, locale: string): string {
    const own = Array.from(
        new Intl.NumberFormat(locale, { useGrouping: false }).format(1234567890),
    );
    return Array.from(text, (c) => {
        const i = own.indexOf(c);
        return i < 0 ? c : "1234567890"[i];
    }).join("");
}

/**
 * The number written plainly ("-1234.5"), or null when the text is not a number in the locale. A grouping separator is
 * accepted only where the locale puts one: "12,50" in en-GB is refused, never read as 1250 (tasks.md P65-T1).
 */
function plainNumber(text: string, locale: string): string | null {
    const { group, decimal, primary, secondary } = separators(locale);
    // Where the locale groups with a space, a person may type any space.
    const spaced = group !== "" && group.trim() === "";
    let body = asciiDigits(text.replace(MARKS, ""), locale);
    const negative = /^[-\u{2212}]/u.test(body);
    if (negative) body = body.slice(1);
    if (spaced) body = body.trim();
    const [integer, fraction, ...more] = body.split(decimal);
    if (more.length > 0 || (fraction !== undefined && !/^\d+$/.test(fraction))) return null;
    const groups = group === "" ? [integer] : integer.split(spaced ? /\s/ : group);
    if (!groups.every((g) => /^\d+$/.test(g))) return null;
    if (groups.length > 1) {
        const [first, ...rest] = groups;
        const last = rest.pop()!;
        if (first.startsWith("0") || first.length > secondary || last.length !== primary)
            return null;
        if (rest.some((g) => g.length !== secondary)) return null;
    }
    const point = fraction === undefined ? "" : `.${fraction}`;
    return `${negative ? "-" : ""}${groups.join("")}${point}`;
}

/**
 * A value set by the program, as the text a person of that locale would type: its decimal mark and digits, no grouping
 * (tasks.md P65-T1: "12.5" shown in de-DE would be read as 125 or refused after one keystroke). Without a locale, as
 * JavaScript writes it.
 */
export function formatAmountText(value: number | undefined, locale: string | undefined): string {
    if (value === undefined) return "";
    if (!locale) return String(value);
    return new Intl.NumberFormat(locale, {
        useGrouping: false,
        maximumFractionDigits: 20,
    }).format(value);
}

/** The most decimals the currency has (2 for EUR, 0 for JPY, 3 for KWD). */
export function currencyDecimals(locale: string, currencyCode: string): number {
    return new Intl.NumberFormat(locale, {
        style: "currency",
        currency: currencyCode,
    }).resolvedOptions().maximumFractionDigits as number;
}

/** Reads `text` as an amount in `currencyCode`, written the way `locale` writes numbers. */
export function readAmount(text: string, locale: string, currencyCode: string): AmountText {
    const trimmed = text.trim();
    if (trimmed === "") return { kind: "empty" };
    const plain = plainNumber(trimmed, locale);
    if (plain === null) return { kind: "invalid", reason: "not-a-number" };
    const decimals = plain.includes(".") ? plain.split(".")[1].length : 0;
    if (decimals > currencyDecimals(locale, currencyCode))
        return { kind: "invalid", reason: "decimals" };
    const value = Number(plain);
    if (!Number.isFinite(value)) return { kind: "invalid", reason: "not-a-number" };
    return { kind: "amount", value };
}

/**
 * What a currency input holds after the person types (tasks.md P54-T2): the value, or none, and why the text could not
 * be read. With a `locale`, the text is read with that locale's separators (`readAmount`). Without one, it is read as
 * JavaScript reads a number ("12.50"), as the input always has; "12,50" is then unreadable, and says so instead of
 * passing for an empty field.
 */
export function readCurrencyText(
    text: string,
    locale: string | undefined,
    currencyCode: string,
): { value: number | undefined; invalid?: "not-a-number" | "decimals" } {
    if (locale) {
        const read = readAmount(text, locale, currencyCode);
        if (read.kind === "amount") return { value: read.value };
        if (read.kind === "empty") return { value: undefined };
        return { value: undefined, invalid: read.reason };
    }
    const trimmed = text.trim();
    if (trimmed === "") return { value: undefined };
    const parsed = Number(trimmed);
    return !Number.isFinite(parsed)
        ? { value: undefined, invalid: "not-a-number" }
        : { value: parsed };
}

/** The locale belongs to the text until it can be rewritten. "1,234" can mean 1.234 or 1234. */
export type CurrencyDraft = { text: string; locale: string | undefined };

/** Recheck the original digits against a new currency before changing their separators (P98-T16). */
export function refreshCurrencyDraft(
    draft: CurrencyDraft,
    locale: string | undefined,
    currencyCode: string,
) {
    const read = readCurrencyText(draft.text, draft.locale, currencyCode);
    if (read.value === undefined || draft.locale === locale)
        return { text: draft.text, locale: draft.locale, ...read };
    return { text: formatAmountText(read.value, locale), locale, ...read };
}

export type AmountRange = {
    locale?: string;
    min?: number;
    max?: number;
    /** The consumer's words for an amount below `min`; with them, the form does not submit. */
    minError?: string;
    /** The consumer's words for an amount above `max`. */
    maxError?: string;
};

/** Which limit the typed text is beyond. Empty or unreadable text is beyond neither; the limits themselves are inside. */
export function amountRangeIssue(text: string, range: AmountRange): "min" | "max" | undefined {
    const { locale, min, max } = range;
    const trimmed = text.trim();
    const plain = trimmed === "" ? null : locale ? plainNumber(trimmed, locale) : trimmed;
    const amount = plain === null ? NaN : Number(plain);
    if (!Number.isFinite(amount)) return undefined;
    if (min !== undefined && amount < min) return "min";
    if (max !== undefined && amount > max) return "max";
    return undefined;
}

// The inputs whose custom validity is ours, so that one set by the consumer is left alone.
const refused = new WeakMap<HTMLInputElement, string>();

/**
 * Holds a text input to its limits, which `min` and `max` attributes cannot do on `type="text"` (tasks.md P65-T18):
 * sets data-amount-out-of-range to "min" or "max", and the matching error as the input's custom validity. Checks now, as
 * the person types and after the form is reset; the returned function stops it. Call it again when the value or a limit
 * changes.
 */
export function watchAmountRange(input: HTMLInputElement, range: AmountRange): () => void {
    const check = () => {
        const issue = amountRangeIssue(input.value, range);
        if (issue) input.setAttribute("data-amount-out-of-range", issue);
        else input.removeAttribute("data-amount-out-of-range");
        const message = issue && (issue === "min" ? range.minError : range.maxError);
        // Another validator may have replaced our message since the last edit.
        // Disabled fields hide validationMessage even while a custom error is set.
        const previous = refused.get(input);
        if (
            input.validity.customError &&
            (previous === undefined || (input.willValidate && input.validationMessage !== previous))
        ) {
            refused.delete(input);
            return;
        }
        if (message) {
            input.setCustomValidity(message);
            refused.set(input, message);
        } else if (refused.delete(input)) input.setCustomValidity("");
    };
    let timer: ReturnType<typeof setTimeout> | undefined;
    // Two turns: the browser resets the field, then a component may write its own value back.
    const stopReset = afterFieldReset(input, () => {
        clearTimeout(timer);
        timer = setTimeout(check, 0);
    });
    input.addEventListener("input", check);
    check();
    return () => {
        clearTimeout(timer);
        input.removeEventListener("input", check);
        stopReset();
    };
}
