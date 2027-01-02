// A browser reports a half-typed number or date ("-", "1e", "1.", a date with one part) as blank. Writing that blank
// back wipes what was typed, so a controlled input is written only when it differs from what the box holds.
import { cleanup, fireEvent, render } from "@solidjs/testing-library";
import { createSignal, flush } from "solid-js";
import { afterEach, describe, expect, test, vi } from "vitest";
import DateInput from "./DateInput";
import DateRange from "./DateRange";
import NumberInput from "./NumberInput";
import QuantityInputDiv from "./QuantityInputDiv";
import TimeInput from "./TimeInput";

afterEach(() => cleanup());

const native = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!;

/** Makes the box read blank, as a half-typed entry does, and records what is written into it. */
function halfType(field: HTMLInputElement): string[] {
    const writes: string[] = [];
    native.set!.call(field, "");
    Object.defineProperty(field, "value", {
        configurable: true,
        get: () => native.get!.call(field),
        set: (value: string) => {
            writes.push(value);
            native.set!.call(field, value);
        },
    });
    return writes;
}

const field = (container: HTMLElement) => container.querySelector("input")!;

describe("a half-typed entry", () => {
    test("stays in a NumberInput, which reports no number rather than 0", () => {
        const heard: (number | undefined)[] = [];
        const { container } = render(() => {
            const [value, setValue] = createSignal<number | undefined>(1);
            return (
                <NumberInput
                    label="N"
                    value={value()}
                    onChange={(next) => {
                        heard.push(next);
                        setValue(next);
                    }}
                />
            );
        });
        flush();
        const writes = halfType(field(container));
        fireEvent.input(field(container));
        flush();
        expect(heard).toEqual([undefined]);
        expect(writes).toEqual([]);
    });

    test("that reads as the same number is not rewritten", () => {
        const { container } = render(() => {
            const [value, setValue] = createSignal<number | undefined>(2);
            return (
                <NumberInput
                    label="N"
                    value={value()}
                    onChange={setValue}
                />
            );
        });
        flush();
        const input = field(container);
        const writes = halfType(input);
        native.set!.call(input, "1.0");
        fireEvent.input(input);
        flush();
        expect(writes).toEqual([]);
        expect(input.value).toBe("1.0");
    });

    test.each([
        ["DateInput", DateInput, "2027-01-02"],
        ["TimeInput", TimeInput, "09:30"],
    ] as const)("stays in a controlled %s", (_, Subject, start) => {
        const { container } = render(() => {
            const [value, setValue] = createSignal<string>(start);
            return (
                <Subject
                    label="D"
                    value={value()}
                    onChange={setValue}
                />
            );
        });
        flush();
        const writes = halfType(field(container));
        fireEvent.input(field(container));
        flush();
        expect(writes).toEqual([]);
    });

    test("stays in a controlled DateRange", () => {
        const { container } = render(() => {
            const [start, setStart] = createSignal("2027-01-02");
            return (
                <DateRange
                    label="R"
                    startLabel="S"
                    endLabel="E"
                    start={start()}
                    onStartChange={setStart}
                />
            );
        });
        flush();
        const writes = halfType(field(container));
        fireEvent.input(field(container));
        flush();
        expect(writes).toEqual([]);
    });

    test("stays in a QuantityInputDiv", () => {
        const { container } = render(() => (
            <QuantityInputDiv
                label="Q"
                magnitudeLabel="M"
                unitLabel="U"
                units={[{ value: "mg", label: "mg" }]}
                magnitude="1"
            />
        ));
        flush();
        const writes = halfType(field(container));
        fireEvent.input(field(container));
        flush();
        expect(writes).toEqual([]);
    });
});

describe("a value the app changes", () => {
    test("is still shown", () => {
        let set!: (next: number) => void;
        const { container } = render(() => {
            const [value, setValue] = createSignal(1);
            set = setValue;
            return (
                <NumberInput
                    label="N"
                    value={value()}
                />
            );
        });
        flush();
        expect(field(container).value).toBe("1");
        set(7);
        flush();
        expect(field(container).value).toBe("7");
    });

    test("keeps the missing-name warning beside a consumer's ref", async () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        render(() => (
            <DateInput
                value="2027-01-02"
                ref={() => {}}
            />
        ));
        flush();
        await Promise.resolve();
        expect(warn.mock.calls.join()).toContain("DateInput");
        warn.mockRestore();
    });

    test("reaches a consumer's ref as well", () => {
        let seen: HTMLInputElement | undefined;
        const { container } = render(() => (
            <NumberInput
                label="N"
                value={3}
                ref={(element: HTMLInputElement) => (seen = element)}
            />
        ));
        flush();
        expect(seen).toBe(field(container));
        expect(field(container).value).toBe("3");
    });
});
