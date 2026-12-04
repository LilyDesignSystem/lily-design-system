import { describe, expect, test } from "vitest";

import { currencyDecimals, formatAmountText, readAmount, readCurrencyText } from "./amount-text";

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
});
