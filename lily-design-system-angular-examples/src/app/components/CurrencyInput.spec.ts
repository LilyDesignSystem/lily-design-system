import { describe, expect, test } from "vitest";
import { TestBed } from "@angular/core/testing";

import { CurrencyInput } from "./CurrencyInput";

function create(code = "EUR") {
    const fixture = TestBed.createComponent(CurrencyInput);
    fixture.componentRef.setInput("currencyCode", code);
    return fixture;
}

function type(fixture: ReturnType<typeof create>, text: string) {
    const el = fixture.nativeElement.querySelector("input") as HTMLInputElement;
    el.value = text;
    el.dispatchEvent(new Event("input"));
    fixture.detectChanges();
    return el;
}

describe("CurrencyInput", () => {
    test("renders the input root with the base class", () => {
        const fixture = create();
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("input.currency-input");
        expect(el).toBeTruthy();
    });

    test("appends the className input to the root class list", () => {
        const fixture = create();
        fixture.componentRef.setInput("className", "extra");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("input.currency-input");
        expect(el).toBeTruthy();
        expect(el.classList.contains("extra")).toBe(true);
    });

    test("exposes the currencyCode via data attribute", () => {
        const fixture = create("JPY");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("input.currency-input");
        expect(el.getAttribute("data-currency-code")).toBe("JPY");
    });

    test("currencyCode is required and never defaulted (no USD assumed)", () => {
        const fixture = TestBed.createComponent(CurrencyInput);
        // A required signal input throws when read before it is set: no default exists.
        expect(() => fixture.detectChanges()).toThrow();
        expect(fixture.nativeElement.innerHTML).not.toContain("USD");
    });

    test("carries the bounds and a decimal keypad", () => {
        const fixture = TestBed.createComponent(CurrencyInput);
        fixture.componentRef.setInput("currencyCode", "EUR");
        fixture.componentRef.setInput("min", 1);
        fixture.componentRef.setInput("max", 9);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("input");
        expect(el.getAttribute("min")).toBe("1");
        expect(el.getAttribute("max")).toBe("9");
        expect(el.getAttribute("inputmode")).toBe("decimal");
    });
});

describe("CurrencyInput locale (P54-T2)", () => {
    test("fr-FR reads 12,50 as 12.5, a grouping space, zero and blank; the text stays as typed", () => {
        const fixture = create("EUR");
        fixture.componentRef.setInput("locale", "fr-FR");
        fixture.detectChanges();
        const c = fixture.componentInstance;
        let el = type(fixture, "12,50");
        expect(c.amount()).toBe(12.5);
        expect(c.value()).toBe("12,50");
        expect(el.hasAttribute("data-amount-invalid")).toBe(false);
        type(fixture, "1 234,5");
        expect(c.amount()).toBe(1234.5);
        type(fixture, "0");
        expect(c.amount()).toBe(0);
        el = type(fixture, "");
        expect(c.amount()).toBeUndefined();
        expect(el.hasAttribute("data-amount-invalid")).toBe(false);
    });

    test("a zero-decimal currency refuses decimals, keeps the text and says why", () => {
        const fixture = create("JPY");
        fixture.componentRef.setInput("locale", "ja-JP");
        fixture.detectChanges();
        type(fixture, "500");
        expect(fixture.componentInstance.amount()).toBe(500);
        const el = type(fixture, "12.5");
        expect(fixture.componentInstance.amount()).toBeUndefined();
        expect(el.value).toBe("12.5");
        expect(el.getAttribute("data-amount-invalid")).toBe("decimals");
    });

    test("without a locale, 12,50 says it cannot be read rather than passing for empty", () => {
        const fixture = create("EUR");
        fixture.detectChanges();
        const el = type(fixture, "12,50");
        expect(fixture.componentInstance.amount()).toBeUndefined();
        expect(el.value).toBe("12,50");
        expect(el.getAttribute("data-amount-invalid")).toBe("not-a-number");
    });
});

describe("CurrencyInput limits", () => {
    test("min and max hold the amount, at and just outside each, with a decimal comma (tasks.md P65-T18)", () => {
        const fixture = create("EUR");
        const set = (name: string, value: unknown) => fixture.componentRef.setInput(name, value);
        set("locale", "fr-FR");
        set("min", 1.5);
        set("max", 1000);
        set("minError", "Peu");
        set("maxError", "Trop");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("input") as HTMLInputElement;
        for (const [text, issue, message] of [
            ["1,50", null, ""],
            ["1,49", "min", "Peu"],
            ["1000", null, ""],
            ["1000,01", "max", "Trop"],
        ]) {
            el.value = text!;
            el.dispatchEvent(new Event("input"));
            fixture.detectChanges();
            expect(el.getAttribute("data-amount-out-of-range")).toBe(issue);
            expect(el.validationMessage).toBe(message);
        }
        set("max", 2000);
        fixture.detectChanges();
        expect(el.hasAttribute("data-amount-out-of-range")).toBe(false);
        expect(el.validationMessage).toBe("");
    });
});

describe("CurrencyInput follows a new locale (P98-T16)", () => {
    test("a readable amount is written for it, so the next key adds to the same amount; unreadable text stays", () => {
        const fixture = create("EUR");
        const locale = (tag: string) => {
            fixture.componentRef.setInput("locale", tag);
            fixture.detectChanges();
        };
        locale("fr-FR");
        const el = type(fixture, "12,50");
        locale("en-GB");
        expect(el.value).toBe("12.5");
        type(fixture, el.value + "1");
        expect(fixture.componentInstance.amount()).toBe(12.51);
        type(fixture, "abc");
        locale("fr-FR");
        expect(el.value).toBe("abc");
        expect(el.getAttribute("data-amount-invalid")).toBe("not-a-number");
    });

    test("text given together with the locale is already written for it", () => {
        const fixture = create("EUR");
        fixture.componentRef.setInput("locale", "de-DE");
        fixture.componentRef.setInput("value", "2");
        fixture.detectChanges();
        fixture.componentRef.setInput("locale", "en-GB");
        fixture.componentRef.setInput("value", "1.500");
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector("input").value).toBe("1.500");
    });
});

test.each(["invalid", "readable", "immediate"])(
    "form reset keeps the amount, draft and validity in sync (%s)",
    async (mode) => {
        const form = document.body.appendChild(document.createElement("form"));
        form.id = "payment";
        try {
            const fixture = create();
            form.append(fixture.nativeElement);
            fixture.componentRef.setInput("locale", "fr-FR");
            fixture.componentRef.setInput("value", "12,5");
            fixture.componentRef.setInput("max", 20);
            fixture.componentRef.setInput("maxError", "Too high");
            fixture.detectChanges();
            const field = fixture.nativeElement.querySelector("input") as HTMLInputElement;
            const edit = async (value: string) => {
                type(fixture, value);
            };
            await edit(mode === "invalid" ? "?" : "35,75");
            if (mode === "invalid")
                expect(field.getAttribute("data-amount-invalid")).toBe("not-a-number");
            else expect(field.validationMessage).toBe("Too high");
            form.reset();
            if (mode === "immediate") await edit("17,25");
            await new Promise<void>((resolve) => setTimeout(() => setTimeout(resolve, 0), 0));
            fixture.detectChanges();
            expect(field.value).toBe(mode === "immediate" ? "17,25" : "12,5");
            expect(field.hasAttribute("data-amount-invalid")).toBe(false);
            expect(field.validationMessage).toBe("");
            expect(field.hasAttribute("data-amount-out-of-range")).toBe(false);
            if (mode !== "immediate") expect(fixture.componentInstance.amount()).toBe(12.5);
            fixture.componentRef.setInput("locale", "en-GB");
            fixture.detectChanges();
            expect(field.value).toBe(mode === "immediate" ? "17.25" : "12.5");
        } finally {
            form.remove();
        }
    },
);

test("a reset preserves the initial amount after a locale change", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    try {
        const fixture = create();
        form.append(fixture.nativeElement);
        fixture.componentRef.setInput("locale", "fr-FR");
        fixture.componentRef.setInput("value", "12,50");
        fixture.detectChanges();
        const field = type(fixture, "21,50");
        fixture.componentRef.setInput("locale", "en-GB");
        fixture.detectChanges();
        expect(field.value).toBe("21.5");
        form.reset();
        await new Promise((resolve) => setTimeout(resolve, 0));
        fixture.detectChanges();
        expect(field.value).toBe("12.5");
        expect(fixture.componentInstance.value()).toBe("12.5");
        expect(fixture.componentInstance.amount()).toBe(12.5);
        expect(field.hasAttribute("data-amount-invalid")).toBe(false);
    } finally {
        form.remove();
    }
});

test("currency precision follows the draft and preserves its original decimal separator", () => {
    const fixture = create();
    fixture.componentRef.setInput("locale", "en-GB");
    fixture.componentRef.setInput("max", 10);
    fixture.detectChanges();
    const field = fixture.nativeElement.querySelector("input") as HTMLInputElement;
    const amount = () => fixture.componentInstance.amount();
    type(fixture, "2.50");
    expect(amount()).toBe(2.5);
    fixture.componentRef.setInput("currencyCode", "JPY");
    fixture.detectChanges();
    expect(field.dataset["amountInvalid"]).toBe("decimals");
    expect(field.value).toBe("2.50");
    expect(amount()).toBeUndefined();
    fixture.componentRef.setInput("currencyCode", "EUR");
    fixture.detectChanges();
    expect(amount()).toBe(2.5);
    expect(field.dataset["amountInvalid"]).toBeUndefined();
    expect(field.value).toBe("2.50");

    fixture.componentRef.setInput("locale", "fr-FR");
    fixture.detectChanges();
    type(fixture, "1,234");
    fixture.componentRef.setInput("locale", "en-GB");
    fixture.detectChanges();
    expect(field.value).toBe("1,234");
    expect(amount()).toBeUndefined();
    expect(field.dataset["amountOutOfRange"]).toBeUndefined();
    fixture.componentRef.setInput("currencyCode", "KWD");
    fixture.detectChanges();
    expect(amount()).toBe(1.234);
    expect(field.value).toBe("1.234");
    expect(field.dataset["amountInvalid"]).toBeUndefined();
});
