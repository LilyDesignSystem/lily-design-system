import { afterEach, describe, expect, test } from "vitest";

import { CurrencyInput } from "./currency-input.js";

if (!customElements.get("lily-currency-input")) {
    customElements.define("lily-currency-input", CurrencyInput);
}

afterEach(() => {
    document.body.innerHTML = "";
});

function render(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}

describe("CurrencyInput", () => {
    test("renders a native input type=text with inputmode=decimal and the base class", () => {
        const host = render('<lily-currency-input label="Price"></lily-currency-input>');

        const input = host.querySelector("input") as HTMLInputElement;
        expect(input.type).toBe("text");
        expect(input.inputMode).toBe("decimal");
        expect(input.classList.contains("currency-input")).toBe(true);
    });

    test("uses label as the accessible name", () => {
        const host = render('<lily-currency-input label="Price"></lily-currency-input>');

        expect(host.querySelector("input")!.getAttribute("aria-label")).toBe("Price");
    });

    test("never defaults currency-code: without it no data-currency-code is rendered", () => {
        const host = render('<lily-currency-input label="Price"></lily-currency-input>');

        expect(host.querySelector("input")!.hasAttribute("data-currency-code")).toBe(false);
        expect(host.innerHTML).not.toContain("USD");
    });

    test("currency-code attribute is reflected as data-currency-code", () => {
        const host = render(
            '<lily-currency-input label="Price" currency-code="GBP"></lily-currency-input>',
        );

        expect(host.querySelector("input")!.getAttribute("data-currency-code")).toBe("GBP");
    });

    test("seeds the initial value from the value attribute", () => {
        const host = render(
            '<lily-currency-input label="Price" value="19.99"></lily-currency-input>',
        );

        expect((host.querySelector("input") as HTMLInputElement).value).toBe("19.99");
    });

    test("exposes a live numeric value property, undefined when empty", () => {
        const host = render(
            '<lily-currency-input label="Price"></lily-currency-input>',
        ) as unknown as CurrencyInput;
        const input = host.querySelector("input") as HTMLInputElement;

        expect(host.value).toBeUndefined();

        host.value = 42.5;

        expect(input.value).toBe("42.5");
        expect(host.value).toBe(42.5);
    });

    test("required, disabled, min, and max propagate to the inner input", () => {
        const host = render(
            '<lily-currency-input label="Price" min="0" max="100" required disabled></lily-currency-input>',
        );

        const input = host.querySelector("input") as HTMLInputElement;
        expect(input.min).toBe("0");
        expect(input.max).toBe("100");
        expect(input.required).toBe(true);
        expect(input.disabled).toBe(true);
    });
});

describe("CurrencyInput follows its attributes (P50-T28)", () => {
    test("shows a change to its attributes, never overwriting what was typed", () => {
        const host = render(
            '<lily-currency-input label="Old" currency-code="EUR" value="1"></lily-currency-input>',
        );
        const input = host.querySelector("input") as HTMLInputElement;
        host.setAttribute("label", "New");
        host.setAttribute("currency-code", "JPY");
        host.setAttribute("min", "0");
        host.setAttribute("required", "");
        host.setAttribute("value", "2");
        host.setAttribute("class", "wide");
        expect(input.getAttribute("aria-label")).toBe("New");
        expect(input.getAttribute("data-currency-code")).toBe("JPY");
        expect(input.getAttribute("min")).toBe("0");
        expect(input.required).toBe(true);
        expect(input.value).toBe("2");
        expect(input.className).toBe("currency-input wide");
        input.value = "9";
        host.setAttribute("value", "3");
        expect(input.value).toBe("9");
        host.removeAttribute("currency-code");
        expect(input.hasAttribute("data-currency-code")).toBe(false);
    });
});

describe("CurrencyInput locale (P54-T2)", () => {
    function type(host: HTMLElement, text: string) {
        const input = host.querySelector("input") as HTMLInputElement;
        input.value = text;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        return input;
    }

    test("fr-FR reads 12,50 as 12.5, a grouping space, zero and blank; the text stays as typed", () => {
        const host = render(
            '<lily-currency-input label="Amount" currency-code="EUR" locale="fr-FR"></lily-currency-input>',
        ) as HTMLElement & { value: number | undefined };
        let input = type(host, "12,50");
        expect(host.value).toBe(12.5);
        expect(input.value).toBe("12,50");
        expect(input.hasAttribute("data-amount-invalid")).toBe(false);
        type(host, "1 234,5");
        expect(host.value).toBe(1234.5);
        type(host, "0");
        expect(host.value).toBe(0);
        input = type(host, "");
        expect(host.value).toBeUndefined();
        expect(input.hasAttribute("data-amount-invalid")).toBe(false);
    });

    test("a zero-decimal currency refuses decimals, keeps the text and says why", () => {
        const host = render(
            '<lily-currency-input label="Amount" currency-code="JPY" locale="ja-JP"></lily-currency-input>',
        ) as HTMLElement & { value: number | undefined };
        type(host, "500");
        expect(host.value).toBe(500);
        const input = type(host, "12.5");
        expect(host.value).toBeUndefined();
        expect(input.value).toBe("12.5");
        expect(input.getAttribute("data-amount-invalid")).toBe("decimals");
    });

    test("without a locale, 12,50 is undefined, never NaN, and says why", () => {
        const host = render(
            '<lily-currency-input label="Amount" currency-code="EUR"></lily-currency-input>',
        ) as HTMLElement & { value: number | undefined };
        const input = type(host, "12,50");
        expect(host.value).toBeUndefined();
        expect(input.getAttribute("data-amount-invalid")).toBe("not-a-number");
    });
});

describe("CurrencyInput outside values (tasks.md P65-T1)", () => {
    test("the value attribute and setter are numbers, shown as the locale writes them", () => {
        const host = render(
            '<lily-currency-input label="Amount" currency-code="EUR" locale="de-DE" value="12.5"></lily-currency-input>',
        ) as HTMLElement & { value: number | undefined };
        const input = host.querySelector("input") as HTMLInputElement;
        expect(input.value).toBe("12,5");
        expect(host.value).toBe(12.5);
        host.value = 7.25;
        expect(input.value).toBe("7,25");
        expect(host.value).toBe(7.25);
        const next = render(
            '<lily-currency-input label="Amount" currency-code="EUR" locale="de-DE"></lily-currency-input>',
        );
        next.setAttribute("value", "3.5");
        expect(next.querySelector("input")!.value).toBe("3,5");
    });
});

describe("CurrencyInput limits", () => {
    test("min and max hold the amount, at and just outside each, with a decimal comma (tasks.md P65-T18)", () => {
        const host = render(
            '<lily-currency-input label="Amount" currency-code="EUR" locale="fr-FR" min="1.5" max="1000" min-error="Peu" max-error="Trop"></lily-currency-input>',
        ) as HTMLElement & { value: number | undefined };
        const el = host.querySelector("input") as HTMLInputElement;
        for (const [text, issue, message] of [
            ["1,50", null, ""],
            ["1,49", "min", "Peu"],
            ["1000", null, ""],
            ["1000,01", "max", "Trop"],
        ]) {
            el.value = text!;
            el.dispatchEvent(new Event("input", { bubbles: true }));
            expect(el.getAttribute("data-amount-out-of-range")).toBe(issue);
            expect(el.validationMessage).toBe(message);
        }
        host.setAttribute("max", "2000");
        expect(el.validationMessage).toBe("");
        host.value = 3000;
        expect(el.validationMessage).toBe("Trop");
        host.setAttribute("max", " ");
        expect(el.validationMessage).toBe("");
        host.remove();
        document.body.appendChild(host);
        host.setAttribute("max", "10");
        expect(el.validationMessage).toBe("Trop");
        expect(host.querySelectorAll("input")).toHaveLength(1);
    });
});

describe("CurrencyInput follows a new locale (P98-T16)", () => {
    test("a readable amount is written for it, so the next key adds to the same amount; unreadable text stays", () => {
        const host = render(
            '<lily-currency-input label="Amount" currency-code="EUR" locale="fr-FR" value="3.5"></lily-currency-input>',
        ) as HTMLElement & { value: number | undefined };
        const el = host.querySelector("input") as HTMLInputElement;
        const type = (text: string) => {
            el.value = text;
            el.dispatchEvent(new Event("input", { bubbles: true }));
        };
        expect(el.value).toBe("3,5");
        host.setAttribute("locale", "en-GB");
        expect(el.value).toBe("3.5");
        // Not touched yet, so the value attribute still decides what it shows.
        host.setAttribute("value", "4.5");
        expect(el.value).toBe("4.5");

        type("12.50");
        host.setAttribute("locale", "fr-FR");
        expect(el.value).toBe("12,5");
        type(el.value + "1");
        expect(host.value).toBe(12.51);
        type("abc");
        host.setAttribute("locale", "en-GB");
        expect(el.value).toBe("abc");
        expect(el.getAttribute("data-amount-invalid")).toBe("not-a-number");
    });
});

test.each(["invalid", "readable", "immediate"])(
    "form reset keeps the amount, draft and validity in sync (%s)",
    async (mode) => {
        const form = document.body.appendChild(document.createElement("form"));
        form.id = "payment";
        try {
            const host = document.createElement("lily-currency-input") as CurrencyInput;
            for (const [key, value] of Object.entries({
                label: "Amount",
                "currency-code": "EUR",
                locale: "fr-FR",
                name: "amount",
                form: form.id,
                value: "12.5",
                max: "20",
                "max-error": "Too high",
            }))
                host.setAttribute(key, value);
            document.body.append(host);
            const field = host.querySelector("input")!;
            const edit = async (value: string) => {
                field.value = value;
                field.dispatchEvent(new Event("input", { bubbles: true }));
            };
            await edit(mode === "invalid" ? "?" : "35,75");
            if (mode === "invalid") expect(field.dataset.amountInvalid).toBe("not-a-number");
            else expect(field.validationMessage).toBe("Too high");
            form.reset();
            if (mode === "immediate") await edit("17,25");
            await new Promise<void>((resolve) => setTimeout(() => setTimeout(resolve, 0), 0));
            expect(field.value).toBe(mode === "immediate" ? "17,25" : "12,5");
            expect(field.hasAttribute("data-amount-invalid")).toBe(false);
            expect(field.validationMessage).toBe("");
            expect(field.hasAttribute("data-amount-out-of-range")).toBe(false);
            if (mode !== "immediate") expect(host.value).toBe(12.5);
            host.setAttribute("locale", "en-GB");
            expect(field.value).toBe(mode === "immediate" ? "17.25" : "12.5");
            expect(new FormData(form).get("amount")).toBe(field.value);
        } finally {
            form.remove();
        }
    },
);

test("currency precision follows the draft and preserves its original decimal separator", () => {
    const host = render(
        '<lily-currency-input currency-code="EUR" locale="en-GB" max="10"></lily-currency-input>',
    ) as HTMLElement & { value: number | undefined };
    const field = host.querySelector("input") as HTMLInputElement;
    const edit = (text: string) => {
        field.value = text;
        field.dispatchEvent(new Event("input", { bubbles: true }));
    };
    const amount = () => host.value;
    edit("2.50");
    expect(amount()).toBe(2.5);
    host.setAttribute("currency-code", "JPY");
    expect(field.dataset.amountInvalid).toBe("decimals");
    expect(field.value).toBe("2.50");
    expect(amount()).toBeUndefined();
    host.setAttribute("currency-code", "EUR");
    expect(amount()).toBe(2.5);
    expect(field.dataset.amountInvalid).toBeUndefined();
    expect(field.value).toBe("2.50");

    host.setAttribute("locale", "fr-FR");
    edit("1,234");
    host.setAttribute("locale", "en-GB");
    expect(field.value).toBe("1,234");
    expect(amount()).toBeUndefined();
    expect(field.dataset.amountOutOfRange).toBeUndefined();
    host.setAttribute("currency-code", "KWD");
    expect(amount()).toBe(1.234);
    expect(field.value).toBe("1.234");
    expect(field.dataset.amountInvalid).toBeUndefined();
});

test("a currency change immediately after a reset cannot restore the old draft", () => {
    const form = document.body.appendChild(document.createElement("form"));
    const host = document.createElement("lily-currency-input") as CurrencyInput;
    host.setAttribute("currency-code", "EUR");
    host.setAttribute("locale", "fr-FR");
    host.setAttribute("value", "5");
    form.append(host);
    const field = host.querySelector("input")!;
    field.value = "1,234";
    field.dispatchEvent(new Event("input", { bubbles: true }));
    form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    form.reset();
    host.setAttribute("locale", "en-GB");
    expect(field.value).toBe("1,234");
    expect(host.value).toBeUndefined();
    form.reset();
    host.setAttribute("currency-code", "KWD");
    expect(field.value).toBe("5");
    expect(host.value).toBe(5);
    expect(field.dataset.amountInvalid).toBeUndefined();
    host.setAttribute("value", "6");
    expect(host.value).toBe(6);
});
