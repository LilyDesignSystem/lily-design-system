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
