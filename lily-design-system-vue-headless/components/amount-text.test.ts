// @vitest-environment jsdom
import { describe, expect, test, vi } from "vitest";

import {
    amountRangeIssue,
    currencyDecimals,
    formatAmountText,
    readAmount,
    readCurrencyText,
    refreshCurrencyDraft,
    watchAmountRange,
} from "./amount-text";

describe("readAmount (tasks.md P54-T2)", () => {
    test("a decimal comma is a decimal in a locale that writes one", () => {
        expect(readAmount("12,50", "fr-FR", "EUR")).toEqual({ kind: "amount", value: 12.5 });
        expect(readAmount("12,50", "de-DE", "EUR")).toEqual({ kind: "amount", value: 12.5 });
    });

    test("grouping separators are read, typed spaces included", () => {
        expect(readAmount("1 234,5", "fr-FR", "EUR")).toEqual({ kind: "amount", value: 1234.5 });
        expect(readAmount("1.234,5", "de-DE", "EUR")).toEqual({ kind: "amount", value: 1234.5 });
        expect(readAmount("1,234.50", "en-GB", "GBP")).toEqual({ kind: "amount", value: 1234.5 });
    });

    test("blank is empty, never zero; zero is an amount", () => {
        expect(readAmount("  ", "en-GB", "GBP")).toEqual({ kind: "empty" });
        expect(readAmount("0", "en-GB", "GBP")).toEqual({ kind: "amount", value: 0 });
    });

    test("text that is not a number in the locale is refused, never guessed", () => {
        expect(readAmount("12.50", "fr-FR", "EUR")).toEqual({
            kind: "invalid",
            reason: "not-a-number",
        });
        expect(readAmount("twelve", "en-GB", "GBP")).toEqual({
            kind: "invalid",
            reason: "not-a-number",
        });
        expect(readAmount("1e3", "en-GB", "GBP")).toEqual({
            kind: "invalid",
            reason: "not-a-number",
        });
    });

    test("more decimals than the currency has are refused", () => {
        expect(currencyDecimals("ja-JP", "JPY")).toBe(0);
        expect(readAmount("1200", "ja-JP", "JPY")).toEqual({ kind: "amount", value: 1200 });
        expect(readAmount("12.5", "ja-JP", "JPY")).toEqual({ kind: "invalid", reason: "decimals" });
        expect(readAmount("1.005", "en-GB", "GBP")).toEqual({
            kind: "invalid",
            reason: "decimals",
        });
    });

    test("a minus sign, typed or typographic", () => {
        expect(readAmount("-5,25", "fr-FR", "EUR")).toEqual({ kind: "amount", value: -5.25 });
        expect(readAmount(String.fromCharCode(0x2212) + "5.25", "en-GB", "GBP")).toEqual({
            kind: "amount",
            value: -5.25,
        });
    });
});

describe("readCurrencyText (P54-T2)", () => {
    test("with a locale: blank, zero, a decimal comma, a grouping separator and a zero-decimal currency", () => {
        expect(readCurrencyText("", "fr-FR", "EUR")).toEqual({ value: undefined });
        expect(readCurrencyText("0", "fr-FR", "EUR")).toEqual({ value: 0 });
        expect(readCurrencyText("12,50", "fr-FR", "EUR")).toEqual({ value: 12.5 });
        expect(readCurrencyText("1 234,5", "fr-FR", "EUR")).toEqual({ value: 1234.5 });
        expect(readCurrencyText("1,234.5", "en-GB", "GBP")).toEqual({ value: 1234.5 });
        expect(readCurrencyText("500", "ja-JP", "JPY")).toEqual({ value: 500 });
        expect(readCurrencyText("12.5", "ja-JP", "JPY")).toEqual({
            value: undefined,
            invalid: "decimals",
        });
        expect(readCurrencyText("12.50", "fr-FR", "EUR")).toEqual({
            value: undefined,
            invalid: "not-a-number",
        });
    });

    test("without a locale: read as a JavaScript number, and unreadable text says so", () => {
        expect(readCurrencyText("12.50", undefined, "EUR")).toEqual({ value: 12.5 });
        expect(readCurrencyText("  ", undefined, "EUR")).toEqual({ value: undefined });
        expect(readCurrencyText("12,50", undefined, "EUR")).toEqual({
            value: undefined,
            invalid: "not-a-number",
        });
    });
});

describe("a separator out of place is refused, never removed (P65-T1)", () => {
    const refused = { kind: "invalid", reason: "not-a-number" };

    test("another locale's decimal mark is not taken for grouping", () => {
        expect(readAmount("12,50", "en-GB", "GBP")).toEqual(refused);
        expect(readAmount("12.50", "de-DE", "EUR")).toEqual(refused);
        expect(readAmount("12 50", "fr-FR", "EUR")).toEqual(refused);
    });

    test("a locale that writes no grouping takes none", () => {
        const locale = "en-US-u-va-posix";
        expect(readAmount("1234.50", locale, "USD")).toEqual({ kind: "amount", value: 1234.5 });
        expect(readAmount("1,234", locale, "USD")).toEqual(refused);
    });

    test("grouping is read only where the locale puts it", () => {
        expect(readAmount("1,234.50", "en-GB", "GBP")).toEqual({ kind: "amount", value: 1234.5 });
        expect(readAmount("1,23,456.50", "en-IN", "INR")).toEqual({
            kind: "amount",
            value: 123456.5,
        });
        for (const text of ["123,456", "1,2345", "12,34,567", "0,500", ",500", "1,,234", "1,234,"])
            expect(readAmount(text, "en-GB", "GBP").kind, text).toBe(
                text === "123,456" ? "amount" : "invalid",
            );
        expect(readAmount("123,456", "en-IN", "INR")).toEqual(refused);
        expect(readAmount("1.5,0", "en-GB", "GBP")).toEqual(refused);
    });
});

describe("the locale's own digits and direction marks (P65-T6)", () => {
    const locales = [
        "en-GB",
        "de-DE",
        "de-CH",
        "en-IN",
        "es-ES",
        "fr-FR",
        "ar-EG-u-nu-arab",
        "fa-IR",
        "bn-BD",
        "th-TH-u-nu-thai",
        "zh-CN-u-nu-hanidec",
    ];

    test.each(locales)("%s reads what its formatter writes", (locale) => {
        for (const value of [0, 12.5, -0.25, 1234.5, -1234567.25, 100000]) {
            for (const useGrouping of [true, false]) {
                const written = new Intl.NumberFormat(locale, {
                    useGrouping,
                    maximumFractionDigits: 2,
                }).format(value);
                expect(readAmount(written, locale, "EUR"), written).toEqual({
                    kind: "amount",
                    value,
                });
            }
            const shown = formatAmountText(value, locale);
            expect(readAmount(shown, locale, "EUR"), shown).toEqual({ kind: "amount", value });
        }
    });

    test("a prefilled value is written for the locale, without grouping", () => {
        expect(formatAmountText(12.5, "de-DE")).toBe("12,5");
        expect(formatAmountText(1234567.5, "en-GB")).toBe("1234567.5");
        expect(formatAmountText(0.1, "en-GB")).toBe("0.1");
        expect(formatAmountText(12.5, undefined)).toBe("12.5");
        expect(formatAmountText(undefined, "de-DE")).toBe("");
    });

    test("rejects numeric overflow instead of returning Infinity (tasks.md Phase 98)", () => {
        const huge = "9".repeat(310);
        expect(readAmount(huge, "en-GB", "GBP")).toEqual({
            kind: "invalid",
            reason: "not-a-number",
        });
        expect(readCurrencyText(huge, "en-GB", "GBP")).toEqual({
            value: undefined,
            invalid: "not-a-number",
        });
        expect(readCurrencyText("1e309", undefined, "GBP")).toEqual({
            value: undefined,
            invalid: "not-a-number",
        });
        expect(readCurrencyText("-1e309", undefined, "GBP")).toEqual({
            value: undefined,
            invalid: "not-a-number",
        });
    });
});

describe("limits (tasks.md P65-T18)", () => {
    const range = { locale: "fr-FR", min: 1.5, max: 1000 };

    test("at a limit is inside it, just outside is not, with a decimal comma", () => {
        expect(amountRangeIssue("1,5", range)).toBeUndefined();
        expect(amountRangeIssue("1,49", range)).toBe("min");
        expect(amountRangeIssue("1 000", range)).toBeUndefined();
        expect(amountRangeIssue("1 000,01", range)).toBe("max");
    });

    test("without a locale the text is read as JavaScript reads it", () => {
        expect(amountRangeIssue("-0.01", { min: 0 })).toBe("min");
        expect(amountRangeIssue("0", { min: 0, max: 0 })).toBeUndefined();
    });

    test("empty or unreadable text is beyond no limit, and no limit refuses nothing", () => {
        for (const text of ["", "  ", "12.50", "abc", "1,"])
            expect(amountRangeIssue(text, range)).toBeUndefined();
        expect(amountRangeIssue("5", {})).toBeUndefined();
    });

    function field(value: string) {
        document.body.innerHTML = '<form><input type="text"></form><form id="other"></form>';
        const input = document.querySelector("input")!;
        input.defaultValue = value;
        return input;
    }
    const type = (input: HTMLInputElement, text: string) => {
        input.value = text;
        input.dispatchEvent(new Event("input"));
    };

    test("marks the input and joins form validation with the consumer's words", () => {
        const input = field("2000");
        const stop = watchAmountRange(input, {
            max: 1000,
            minError: "Too low",
            maxError: "Too high",
        });
        expect(input.getAttribute("data-amount-out-of-range")).toBe("max");
        expect(input.validationMessage).toBe("Too high");
        expect(input.form!.checkValidity()).toBe(false);
        type(input, "1000");
        expect(input.hasAttribute("data-amount-out-of-range")).toBe(false);
        expect(input.form!.checkValidity()).toBe(true);
        stop();
        type(input, "2000");
        expect(input.hasAttribute("data-amount-out-of-range")).toBe(false);
    });

    test("without words it only marks, and leaves the consumer's own custom validity", () => {
        const input = field("0");
        input.setCustomValidity("Mine");
        watchAmountRange(input, { min: 1 })();
        expect(input.getAttribute("data-amount-out-of-range")).toBe("min");
        expect(input.validationMessage).toBe("Mine");
        watchAmountRange(input, {})();
        expect(input.validationMessage).toBe("Mine");
    });

    test("words set earlier are cleared when the limit moves", () => {
        const input = field("0");
        watchAmountRange(input, { min: 1, minError: "Too low" })();
        expect(input.validationMessage).toBe("Too low");
        watchAmountRange(input, { min: 0, minError: "Too low" })();
        expect(input.validationMessage).toBe("");
    });

    test("checks again after its own form is reset, and not after another's", () => {
        vi.useFakeTimers();
        const input = field("5");
        const stop = watchAmountRange(input, { max: 10, maxError: "Too high" });
        type(input, "11");
        document.querySelector<HTMLFormElement>("#other")!.reset();
        vi.runAllTimers();
        expect(input.validationMessage).toBe("Too high");
        input.form!.reset();
        vi.runAllTimers();
        expect(input.validationMessage).toBe("");
        type(input, "11");
        input.form!.reset();
        stop();
        vi.runAllTimers();
        expect(input.validationMessage).toBe("Too high");
        vi.useRealTimers();
    });

    test("overflow is unreadable and cannot trigger a range message", () => {
        for (const locale of ["en-GB", undefined]) {
            for (const sign of ["", "-"]) {
                const text = sign + "9".repeat(310);
                expect(readCurrencyText(text, locale, "GBP").invalid).toBe("not-a-number");
                expect(amountRangeIssue(text, { locale, min: -10, max: 10 })).toBeUndefined();
            }
        }
    });

    test("a replacement custom validity message belongs to the consumer", () => {
        const input = field("11");
        const stop = watchAmountRange(input, { max: 10, maxError: "Too high" });
        input.setCustomValidity("Pending review");
        type(input, "12");
        expect(input.validationMessage).toBe("Pending review");
        type(input, "9");
        expect(input.validationMessage).toBe("Pending review");
        input.setCustomValidity("");
        type(input, "12");
        expect(input.validationMessage).toBe("Too high");
        stop();
    });

    test("a disabled field hides the message without transferring ownership", () => {
        const input = field("11");
        const stop = watchAmountRange(input, { max: 10, maxError: "Too high" });
        input.disabled = true;
        type(input, "9");
        input.disabled = false;
        expect(input.validationMessage).toBe("");
        stop();
    });

    test.each(["shadow", "stopped", "cancelled", "disposed"])(
        "reset inside a %s form respects event and watcher lifetimes",
        (mode) => {
            vi.useFakeTimers();
            const host = document.body.appendChild(document.createElement("div"));
            const root = mode === "shadow" ? host.attachShadow({ mode: "open" }) : host;
            root.innerHTML = '<form id="pay"></form><input form="pay" value="5">';
            const input = root.querySelector("input")!;
            const form = input.form!;
            const stop = watchAmountRange(input, { max: 10, maxError: "Too high" });
            try {
                type(input, "11");
                if (mode === "stopped") form.addEventListener("reset", (e) => e.stopPropagation());
                if (mode === "cancelled") {
                    form.addEventListener("reset", (e) => e.preventDefault());
                    input.value = "5";
                }
                form.reset();
                if (mode === "disposed") {
                    form.reset();
                    vi.runOnlyPendingTimers();
                    stop();
                }
                vi.runAllTimers();
                const unchanged = mode === "cancelled" || mode === "disposed";
                expect(input.validationMessage).toBe(unchanged ? "Too high" : "");
                expect(input.hasAttribute("data-amount-out-of-range")).toBe(unchanged);
            } finally {
                stop();
                host.remove();
                vi.useRealTimers();
            }
        },
    );
});

describe("refreshCurrencyDraft", () => {
    test("a currency change checks typed zeros and preserves the original digits", () => {
        const draft = { text: "2.50", locale: "en-GB" };
        const yen = refreshCurrencyDraft(draft, "en-GB", "JPY");
        expect(yen).toEqual({ ...draft, value: undefined, invalid: "decimals" });
        expect(refreshCurrencyDraft(yen, "en-GB", "EUR")).toEqual({ ...draft, value: 2.5 });
    });

    test("unreadable text keeps its source locale until a currency accepts it", () => {
        const draft = { text: "1,234", locale: "fr-FR" };
        const euro = refreshCurrencyDraft(draft, "en-GB", "EUR");
        expect(euro).toEqual({ ...draft, value: undefined, invalid: "decimals" });
        expect(refreshCurrencyDraft(euro, "en-GB", "KWD")).toEqual({
            text: "1.234",
            locale: "en-GB",
            value: 1.234,
        });
    });

    test("an incomplete invariant amount never becomes a grouped number on a locale switch", () => {
        const draft = { text: "1,234", locale: undefined };
        expect(refreshCurrencyDraft(draft, "en-GB", "GBP")).toEqual({
            ...draft,
            value: undefined,
            invalid: "not-a-number",
        });
    });
});
