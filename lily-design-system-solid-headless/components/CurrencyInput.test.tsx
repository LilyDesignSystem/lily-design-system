import { createSignal, flush } from "solid-js";
import { render, screen } from "@solidjs/testing-library";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";

import Subject from "./CurrencyInput";

describe("CurrencyInput", () => {
    test("renders an input with class currency-input", () => {
        const { container } = render(() => (
            <Subject
                label="Amount"
                currencyCode="EUR"
            />
        ));
        const input = container.querySelector(".currency-input") as HTMLInputElement;
        expect(input).toBeTruthy();
        expect(input.tagName).toBe("INPUT");
    });

    test("uses type=text and inputmode=decimal", () => {
        render(() => (
            <Subject
                label="Amount"
                currencyCode="EUR"
            />
        ));
        const input = screen.getByLabelText("Amount") as HTMLInputElement;
        expect(input.getAttribute("type")).toBe("text");
        expect(input.getAttribute("inputmode")).toBe("decimal");
    });

    test("applies aria-label from label prop", () => {
        render(() => (
            <Subject
                label="Amount"
                currencyCode="EUR"
            />
        ));
        expect(screen.getByLabelText("Amount")).toBeTruthy();
    });

    test("displays the value prop", () => {
        render(() => (
            <Subject
                label="Amount"
                currencyCode="EUR"
                value={42.5}
            />
        ));
        const input = screen.getByLabelText("Amount") as HTMLInputElement;
        expect(input.value).toBe("42.5");
    });

    test("displays empty string when value is undefined", () => {
        render(() => (
            <Subject
                label="Amount"
                currencyCode="EUR"
            />
        ));
        const input = screen.getByLabelText("Amount") as HTMLInputElement;
        expect(input.value).toBe("");
    });

    test("calls onChange with parsed number when input changes", async () => {
        const user: UserEvent = userEvent.setup();
        const onChange = vi.fn();
        render(() => (
            <Subject
                label="Amount"
                currencyCode="EUR"
                onChange={onChange}
            />
        ));
        await user.type(screen.getByLabelText("Amount"), "5");
        expect(onChange).toHaveBeenLastCalledWith(5);
    });

    test("calls onChange with undefined when input is cleared", async () => {
        const user: UserEvent = userEvent.setup();
        const onChange = vi.fn();
        render(() => (
            <Subject
                label="Amount"
                currencyCode="EUR"
                value={5}
                onChange={onChange}
            />
        ));
        await user.clear(screen.getByLabelText("Amount"));
        expect(onChange).toHaveBeenLastCalledWith(undefined);
    });

    test("exposes the currencyCode via data attribute", () => {
        render(() => (
            <Subject
                label="Amount"
                currencyCode="EUR"
            />
        ));
        const input = screen.getByLabelText("Amount") as HTMLInputElement;
        expect(input.getAttribute("data-currency-code")).toBe("EUR");
    });

    test("never defaults currencyCode (no USD assumed)", () => {
        // @ts-expect-error currencyCode is required
        render(() => <Subject label="Amount" />);
        const input = screen.getByLabelText("Amount") as HTMLInputElement;
        expect(input.hasAttribute("data-currency-code")).toBe(false);
        expect(input.outerHTML).not.toContain("USD");
    });

    test("applies disabled attribute", () => {
        render(() => (
            <Subject
                label="Amount"
                currencyCode="EUR"
                disabled
            />
        ));
        const input = screen.getByLabelText("Amount") as HTMLInputElement;
        expect(input.disabled).toBe(true);
    });

    test("applies required attribute", () => {
        render(() => (
            <Subject
                label="Amount"
                currencyCode="EUR"
                required
            />
        ));
        const input = screen.getByLabelText("Amount") as HTMLInputElement;
        expect(input.required).toBe(true);
    });
});

describe("CurrencyInput locale (P54-T2)", () => {
    function Controlled(props: {
        locale?: string;
        currencyCode: string;
        seen: (v: number | undefined) => void;
    }) {
        const [value, setValue] = createSignal<number | undefined>(undefined);
        return (
            <Subject
                label="Amount"
                currencyCode={props.currencyCode}
                locale={props.locale}
                value={value()}
                onChange={(v) => {
                    setValue(v);
                    props.seen(v);
                }}
            />
        );
    }

    test("fr-FR reads 12,50 as 12.5 and a grouping space; the text stays as typed", async () => {
        const user = userEvent.setup();
        const seen = vi.fn();
        render(() => (
            <Controlled
                locale="fr-FR"
                currencyCode="EUR"
                seen={seen}
            />
        ));
        const input = screen.getByLabelText("Amount") as HTMLInputElement;
        await user.type(input, "12,50");
        expect(seen).toHaveBeenLastCalledWith(12.5);
        expect(input.value).toBe("12,50");
        await user.clear(input);
        await user.type(input, "1 234,5");
        expect(seen).toHaveBeenLastCalledWith(1234.5);
        await user.clear(input);
        expect(seen).toHaveBeenLastCalledWith(undefined);
        await user.type(input, "0");
        expect(seen).toHaveBeenLastCalledWith(0);
    });

    test("a zero-decimal currency refuses decimals, keeps the text and says why", async () => {
        const user = userEvent.setup();
        const seen = vi.fn();
        render(() => (
            <Controlled
                locale="ja-JP"
                currencyCode="JPY"
                seen={seen}
            />
        ));
        const input = screen.getByLabelText("Amount") as HTMLInputElement;
        await user.type(input, "12.5");
        expect(seen).toHaveBeenLastCalledWith(undefined);
        expect(input.value).toBe("12.5");
        expect(input.getAttribute("data-amount-invalid")).toBe("decimals");
    });

    test("an app that only listens keeps the typed text", async () => {
        const user = userEvent.setup();
        const seen = vi.fn();
        render(() => (
            <Subject
                label="Amount"
                currencyCode="EUR"
                locale="fr-FR"
                onChange={seen}
            />
        ));
        const input = screen.getByLabelText("Amount") as HTMLInputElement;
        await user.type(input, "12,5");
        expect(seen).toHaveBeenLastCalledWith(12.5);
        expect(input.value).toBe("12,5");
    });

    test("without a locale, 12,50 says it cannot be read rather than passing for empty", async () => {
        const user = userEvent.setup();
        const seen = vi.fn();
        render(() => (
            <Controlled
                currencyCode="EUR"
                seen={seen}
            />
        ));
        const input = screen.getByLabelText("Amount") as HTMLInputElement;
        await user.type(input, "12,50");
        expect(seen).toHaveBeenLastCalledWith(undefined);
        expect(input.value).toBe("12,50");
        expect(input.getAttribute("data-amount-invalid")).toBe("not-a-number");
    });
});

describe("CurrencyInput outside values (tasks.md P65-T1)", () => {
    test("a prefilled fraction is written for the locale and keeps its size when edited", async () => {
        const user = userEvent.setup();
        const seen = vi.fn();
        render(() => (
            <Subject
                label="Amount"
                currencyCode="EUR"
                locale="de-DE"
                value={12.5}
                onChange={seen}
            />
        ));
        const input = screen.getByLabelText("Amount") as HTMLInputElement;
        expect(input.value).toBe("12,5");
        expect(input.defaultValue).toBe("12,5");
        await user.type(input, "1");
        expect(seen).toHaveBeenLastCalledWith(12.51);
    });
});

describe("CurrencyInput follows its parent (tasks.md P65-T5)", () => {
    const setup = () => {
        const [value, setValue] = createSignal(10);
        const [other, setOther] = createSignal("");
        render(() => (
            <Subject
                label="Amount"
                currencyCode="EUR"
                value={value()}
                title={other()}
            />
        ));
        const input = screen.getByLabelText("Amount") as HTMLInputElement;
        const set = (next: number) => {
            setValue(next);
            flush();
        };
        const touch = () => {
            setOther("again");
            flush();
        };
        return { input, set, touch };
    };

    test("an edit, its echo, then an undo shows the earlier value", async () => {
        const user = userEvent.setup();
        const { input, set } = setup();
        await user.clear(input);
        await user.type(input, "20");
        set(20);
        expect(input.value).toBe("20");
        set(10);
        expect(input.value).toBe("10");
    });

    test("a parent that never passes the value back keeps the typed text", async () => {
        const user = userEvent.setup();
        const { input, touch } = setup();
        await user.type(input, "5");
        touch();
        expect(input.value).toBe("105");
    });
});

describe("CurrencyInput limits", () => {
    test("min and max hold the amount, at and just outside each, with a decimal comma (tasks.md P65-T18)", async () => {
        const user = userEvent.setup();
        const [max, setMax] = createSignal(1000);
        let given: HTMLInputElement | undefined;
        render(() => (
            <Subject
                label="Amount"
                currencyCode="EUR"
                locale="fr-FR"
                min={1.5}
                max={max()}
                minError="Peu"
                maxError="Trop"
                ref={(el: HTMLInputElement) => (given = el)}
            />
        ));
        flush();
        const el = screen.getByLabelText("Amount") as HTMLInputElement;
        expect(given).toBe(el);
        for (const [text, issue, message] of [
            ["1,50", null, ""],
            ["1,49", "min", "Peu"],
            ["1000", null, ""],
            ["1000,01", "max", "Trop"],
        ]) {
            await user.clear(el);
            await user.type(el, text!);
            flush();
            expect(el.getAttribute("data-amount-out-of-range")).toBe(issue);
            expect(el.validationMessage).toBe(message);
            expect(el.value).toBe(text);
        }
        setMax(2000);
        flush();
        expect(el.hasAttribute("data-amount-out-of-range")).toBe(false);
        expect(el.validationMessage).toBe("");
    });

    test("without a ref of the consumer's, the limits still hold", () => {
        render(() => (
            <Subject
                label="Amount"
                currencyCode="EUR"
                value={11}
                max={10}
            />
        ));
        flush();
        expect(screen.getByLabelText("Amount").getAttribute("data-amount-out-of-range")).toBe(
            "max",
        );
    });
});

describe("CurrencyInput follows a new locale (P98-T16)", () => {
    test("a readable amount is written for it, so the next key adds to the same amount; unreadable text stays", async () => {
        const user = userEvent.setup();
        const [locale, setLocale] = createSignal("fr-FR");
        let amount: number | undefined;
        render(() => (
            <Subject
                label="Amount"
                currencyCode="EUR"
                locale={locale()}
                onChange={(value: number | undefined) => (amount = value)}
            />
        ));
        const el = screen.getByLabelText("Amount") as HTMLInputElement;
        await user.type(el, "12,50");
        flush();
        setLocale("en-GB");
        flush();
        expect(el.value).toBe("12.5");
        await user.type(el, "1");
        flush();
        expect(amount).toBe(12.51);
        await user.clear(el);
        await user.type(el, "abc");
        flush();
        setLocale("fr-FR");
        flush();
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
            const onChange = vi.fn();
            const [locale, setLocale] = createSignal("fr-FR");
            render(() => (
                <Subject
                    label="Amount"
                    currencyCode="EUR"
                    locale={locale()}
                    name="amount"
                    form={form.id}
                    value={12.5}
                    max={20}
                    maxError="Too high"
                    onChange={onChange}
                />
            ));
            flush();
            const field = screen.getByRole("textbox") as HTMLInputElement;
            const edit = async (value: string) => {
                field.value = value;
                field.dispatchEvent(new Event("input", { bubbles: true }));
                flush();
            };
            await edit(mode === "invalid" ? "?" : "35,75");
            if (mode === "invalid") expect(field.dataset.amountInvalid).toBe("not-a-number");
            else expect(field.validationMessage).toBe("Too high");
            form.reset();
            if (mode === "immediate") await edit("17,25");
            await new Promise<void>((resolve) => setTimeout(() => setTimeout(resolve, 0), 0));
            flush();
            expect(field.value).toBe(mode === "immediate" ? "17,25" : "12,5");
            expect(field.hasAttribute("data-amount-invalid")).toBe(false);
            expect(field.validationMessage).toBe("");
            expect(field.hasAttribute("data-amount-out-of-range")).toBe(false);
            if (mode !== "immediate") expect(onChange).toHaveBeenCalledTimes(1);
            setLocale("en-GB");
            flush();
            expect(field.value).toBe(mode === "immediate" ? "17.25" : "12.5");
            expect(new FormData(form).get("amount")).toBe(field.value);
        } finally {
            form.remove();
        }
    },
);

test("currency precision follows the draft and preserves its original decimal separator", () => {
    const onChange = vi.fn();
    const [code, setCode] = createSignal("EUR");
    const [locale, setLocale] = createSignal("en-GB");
    render(() => (
        <Subject
            label="Amount"
            currencyCode={code()}
            locale={locale()}
            max={10}
            onChange={onChange}
        />
    ));
    const field = screen.getByLabelText("Amount") as HTMLInputElement;
    const edit = (text: string) => {
        field.value = text;
        field.dispatchEvent(new Event("input", { bubbles: true }));
        flush();
    };
    const amount = () => onChange.mock.lastCall?.[0];
    edit("2.50");
    expect(amount()).toBe(2.5);
    setCode("JPY");
    flush();
    expect(field.dataset.amountInvalid).toBe("decimals");
    expect(field.value).toBe("2.50");
    expect(amount()).toBeUndefined();
    setCode("EUR");
    flush();
    expect(amount()).toBe(2.5);
    expect(field.dataset.amountInvalid).toBeUndefined();
    expect(field.value).toBe("2.50");

    setLocale("fr-FR");
    flush();
    edit("1,234");
    setLocale("en-GB");
    flush();
    expect(field.value).toBe("1,234");
    expect(amount()).toBeUndefined();
    expect(field.dataset.amountOutOfRange).toBeUndefined();
    setCode("KWD");
    flush();
    expect(amount()).toBe(1.234);
    expect(field.value).toBe("1.234");
    expect(field.dataset.amountInvalid).toBeUndefined();
    expect(onChange.mock.calls).toEqual([[2.5], [undefined], [2.5], [undefined], [1.234]]);
});
