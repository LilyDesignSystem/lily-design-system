import { describe, expect, test } from "vitest";
import { render, screen, fireEvent } from "@testing-library/vue";

import Subject from "./CurrencyInput.vue";

describe("CurrencyInput", () => {
    test("renders an input with class currency-input", () => {
        const { container } = render(Subject, { props: { label: "Amount", currencyCode: "EUR" } });
        const input = container.querySelector(".currency-input") as HTMLInputElement;
        expect(input).toBeTruthy();
        expect(input.tagName).toBe("INPUT");
    });

    test("uses type=text and inputmode=decimal", () => {
        render(Subject, { props: { label: "Amount", currencyCode: "EUR" } });
        const input = screen.getByLabelText("Amount") as HTMLInputElement;
        expect(input.getAttribute("type")).toBe("text");
        expect(input.getAttribute("inputmode")).toBe("decimal");
    });

    test("displays the modelValue prop", () => {
        render(Subject, { props: { label: "Amount", modelValue: 42.5 } });
        const input = screen.getByLabelText("Amount") as HTMLInputElement;
        expect(input.value).toBe("42.5");
    });

    test("displays empty string when modelValue is undefined", () => {
        render(Subject, { props: { label: "Amount", currencyCode: "EUR" } });
        const input = screen.getByLabelText("Amount") as HTMLInputElement;
        expect(input.value).toBe("");
    });

    test("emits update:modelValue with parsed number on input", async () => {
        const { emitted } = render(Subject, { props: { label: "Amount", currencyCode: "EUR" } });
        const input = screen.getByLabelText("Amount");
        await fireEvent.update(input, "5");
        const events = emitted()["update:modelValue"];
        expect(events?.[events.length - 1]).toEqual([5]);
    });

    test("emits undefined when the input is cleared", async () => {
        const { emitted } = render(Subject, { props: { label: "Amount", modelValue: 5 } });
        const input = screen.getByLabelText("Amount");
        await fireEvent.update(input, "");
        const events = emitted()["update:modelValue"];
        expect(events?.[events.length - 1]).toEqual([undefined]);
    });

    test("exposes the currencyCode via data attribute", () => {
        render(Subject, { props: { label: "Amount", currencyCode: "EUR" } });
        const input = screen.getByLabelText("Amount") as HTMLInputElement;
        expect(input.getAttribute("data-currency-code")).toBe("EUR");
    });

    test("never defaults currencyCode (no USD assumed)", () => {
        // @ts-expect-error currencyCode is required
        render(Subject, { props: { label: "Amount" } });
        const input = screen.getByLabelText("Amount") as HTMLInputElement;
        expect(input.hasAttribute("data-currency-code")).toBe(false);
        expect(input.outerHTML).not.toContain("USD");
    });

    test("applies disabled attribute", () => {
        render(Subject, { props: { label: "Amount", disabled: true } });
        const input = screen.getByLabelText("Amount") as HTMLInputElement;
        expect(input.disabled).toBe(true);
    });
});

describe("CurrencyInput locale (P54-T2)", () => {
    const last = (emitted: () => Record<string, unknown[][]>) => {
        const events = emitted()["update:modelValue"] ?? [];
        return events[events.length - 1]?.[0];
    };

    test("fr-FR reads 12,50 as 12.5, a grouping space, zero and blank; the text stays as typed", async () => {
        const { emitted } = render(Subject, {
            props: { label: "Amount", currencyCode: "EUR", locale: "fr-FR" },
        });
        const input = screen.getByLabelText("Amount") as HTMLInputElement;
        await fireEvent.update(input, "12,50");
        expect(last(emitted)).toBe(12.5);
        expect(input.value).toBe("12,50");
        await fireEvent.update(input, "1 234,5");
        expect(last(emitted)).toBe(1234.5);
        await fireEvent.update(input, "0");
        expect(last(emitted)).toBe(0);
        await fireEvent.update(input, "");
        expect(last(emitted)).toBeUndefined();
        expect(input.hasAttribute("data-amount-invalid")).toBe(false);
    });

    test("a zero-decimal currency refuses decimals, keeps the text and says why", async () => {
        const { emitted } = render(Subject, {
            props: { label: "Amount", currencyCode: "JPY", locale: "ja-JP" },
        });
        const input = screen.getByLabelText("Amount") as HTMLInputElement;
        await fireEvent.update(input, "500");
        expect(last(emitted)).toBe(500);
        await fireEvent.update(input, "12.5");
        expect(last(emitted)).toBeUndefined();
        expect(input.value).toBe("12.5");
        expect(input.getAttribute("data-amount-invalid")).toBe("decimals");
    });

    test("without a locale, 12,50 says it cannot be read rather than passing for empty", async () => {
        const { emitted } = render(Subject, {
            props: { label: "Amount", currencyCode: "EUR", modelValue: 5 },
        });
        const input = screen.getByLabelText("Amount") as HTMLInputElement;
        await fireEvent.update(input, "12,50");
        expect(last(emitted)).toBeUndefined();
        expect(input.value).toBe("12,50");
        expect(input.getAttribute("data-amount-invalid")).toBe("not-a-number");
    });

    test("a new modelValue from outside replaces the text", async () => {
        const { rerender } = render(Subject, {
            props: { label: "Amount", currencyCode: "EUR", modelValue: 5 },
        });
        const input = screen.getByLabelText("Amount") as HTMLInputElement;
        await rerender({ label: "Amount", currencyCode: "EUR", modelValue: 7.25 });
        expect(input.value).toBe("7.25");
    });
});

describe("CurrencyInput outside values (tasks.md P65-T1)", () => {
    test("a prefilled fraction is written for the locale and keeps its size when edited", async () => {
        const { emitted, rerender } = render(Subject, {
            props: { label: "Amount", currencyCode: "EUR", locale: "de-DE", modelValue: 12.5 },
        });
        const input = screen.getByLabelText("Amount") as HTMLInputElement;
        expect(input.value).toBe("12,5");
        await fireEvent.update(input, input.value + "1");
        const events = emitted()["update:modelValue"] as unknown[][];
        expect(events[events.length - 1]).toEqual([12.51]);
        await rerender({ modelValue: 7.25 });
        expect(input.value).toBe("7,25");
    });

    test("a form reset writes the value for the locale", async () => {
        const form = document.createElement("form");
        document.body.appendChild(form);
        render(Subject, {
            container: form,
            props: { label: "Amount", currencyCode: "EUR", locale: "de-DE", modelValue: 12.5 },
        });
        const input = screen.getByLabelText("Amount") as HTMLInputElement;
        input.value = "99";
        form.reset();
        await new Promise((done) => setTimeout(done, 5));
        expect(input.value).toBe("12,5");
        form.remove();
    });
});

describe("CurrencyInput follows its parent (tasks.md P65-T5)", () => {
    const setup = () => {
        const view = render(Subject, {
            props: { label: "Amount", currencyCode: "EUR", modelValue: 10 },
        });
        return { ...view, input: screen.getByLabelText("Amount") as HTMLInputElement };
    };

    test("an edit, its echo, then an undo shows the earlier value", async () => {
        const { input, rerender } = setup();
        await fireEvent.update(input, "20");
        await rerender({ modelValue: 20 });
        expect(input.value).toBe("20");
        await rerender({ modelValue: 10 });
        expect(input.value).toBe("10");
    });

    test("a parent that never passes the value back keeps the typed text", async () => {
        const { input, rerender } = setup();
        await fireEvent.update(input, "105");
        await rerender({ modelValue: 10, label: "Amount" });
        expect(input.value).toBe("105");
    });
});

describe("CurrencyInput limits", () => {
    test("min and max hold the amount, at and just outside each, with a decimal comma (tasks.md P65-T18)", async () => {
        const props = {
            label: "Amount",
            currencyCode: "EUR",
            locale: "fr-FR",
            min: 1.5,
            max: 1000,
            minError: "Peu",
            maxError: "Trop",
        };
        const { rerender } = render(Subject, { props });
        const el = screen.getByLabelText("Amount") as HTMLInputElement;
        for (const [text, issue, message] of [
            ["1,50", null, ""],
            ["1,49", "min", "Peu"],
            ["1000", null, ""],
            ["1000,01", "max", "Trop"],
        ]) {
            await fireEvent.update(el, text!);
            expect(el.getAttribute("data-amount-out-of-range")).toBe(issue);
            expect(el.validationMessage).toBe(message);
            expect(el.value).toBe(text);
        }
        await rerender({ ...props, max: 2000 });
        expect(el.hasAttribute("data-amount-out-of-range")).toBe(false);
        expect(el.validationMessage).toBe("");
    });
});

describe("CurrencyInput follows a new locale (P98-T16)", () => {
    test("a readable amount is written for it, so the next key adds to the same amount; unreadable text stays", async () => {
        const props = {
            label: "Amount",
            currencyCode: "EUR",
            locale: "fr-FR",
            modelValue: undefined,
        };
        const { rerender, emitted } = render(Subject, { props });
        const el = screen.getByLabelText("Amount") as HTMLInputElement;
        await fireEvent.update(el, "12,50");
        await rerender({ locale: "en-GB" });
        expect(el.value).toBe("12.5");
        await fireEvent.update(el, el.value + "1");
        expect(emitted("update:modelValue").at(-1)).toEqual([12.51]);
        await fireEvent.update(el, "abc");
        await rerender({ locale: "fr-FR" });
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
            const { rerender, emitted } = render(Subject, {
                props: {
                    label: "Amount",
                    currencyCode: "EUR",
                    locale: "fr-FR",
                    name: "amount",
                    form: form.id,
                    modelValue: 12.5,
                    max: 20,
                    maxError: "Too high",
                },
            });
            const field = screen.getByRole("textbox") as HTMLInputElement;
            const edit = async (value: string) => {
                await fireEvent.input(field, { target: { value } });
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
            if (mode !== "immediate") expect(emitted("update:modelValue")).toHaveLength(1);
            await rerender({ locale: "en-GB" });
            expect(field.value).toBe(mode === "immediate" ? "17.25" : "12.5");
            expect(new FormData(form).get("amount")).toBe(field.value);
        } finally {
            form.remove();
        }
    },
);

test("currency precision follows the draft and preserves its original decimal separator", async () => {
    const { rerender, emitted } = render(Subject, {
        props: {
            label: "Amount",
            currencyCode: "EUR",
            locale: "en-GB",
            max: 10,
            modelValue: undefined,
        },
    });
    const field = screen.getByLabelText("Amount") as HTMLInputElement;
    const amount = () => (emitted("update:modelValue").at(-1) as unknown[])[0];
    await fireEvent.update(field, "2.50");
    expect(amount()).toBe(2.5);
    await rerender({ currencyCode: "JPY", locale: "en-GB" });
    expect(field.dataset.amountInvalid).toBe("decimals");
    expect(field.value).toBe("2.50");
    expect(amount()).toBeUndefined();
    await rerender({ currencyCode: "EUR", locale: "en-GB" });
    expect(amount()).toBe(2.5);
    expect(field.dataset.amountInvalid).toBeUndefined();
    expect(field.value).toBe("2.50");

    await rerender({ currencyCode: "EUR", locale: "fr-FR" });
    await fireEvent.update(field, "1,234");
    await rerender({ currencyCode: "EUR", locale: "en-GB" });
    expect(field.value).toBe("1,234");
    expect(amount()).toBeUndefined();
    expect(field.dataset.amountOutOfRange).toBeUndefined();
    await rerender({ currencyCode: "KWD", locale: "en-GB" });
    expect(amount()).toBe(1.234);
    expect(field.value).toBe("1.234");
    expect(field.dataset.amountInvalid).toBeUndefined();
});
