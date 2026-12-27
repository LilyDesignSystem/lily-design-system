import { render, screen } from "@solidjs/testing-library";
import { createSignal, flush } from "solid-js";
import { describe, expect, test } from "vitest";
import Combobox from "./Combobox";

import Subject from "./Field";

describe("Field", () => {
    test("renders label", () => {
        render(() => <Subject label="Name">input</Subject>);
        expect(screen.getByText("Name")).toBeTruthy();
    });

    test("renders description", () => {
        render(() => (
            <Subject
                label="Name"
                description="Full name"
            >
                input
            </Subject>
        ));
        expect(screen.getByText("Full name")).toBeTruthy();
    });

    test("passes through attributes", () => {
        render(() => (
            <Subject
                label="N"
                data-testid="f"
            >
                C
            </Subject>
        ));
        expect(screen.getByTestId("f")).toBeTruthy();
    });
});

// P96-T46: the control takes only the id; Field links the description and the error itself, after none of the
// consumer's own ids are lost, and marks it aria-invalid while an error is shown.
describe("links its words to the control it wraps (P96-T46)", () => {
    test("a native input: description and error first, the consumer's own id kept", () => {
        const [error, setError] = createSignal<string | undefined>("Choose a medicine");
        render(() => (
            <Subject
                label="Medicine"
                inputId="medicine"
                description="As on the label"
                error={error()}
            >
                <input
                    id="medicine"
                    aria-describedby="counter"
                />
            </Subject>
        ));
        flush();
        const input = screen.getByLabelText("Medicine");
        expect(input.getAttribute("aria-describedby")).toBe("medicine-desc medicine-error counter");
        expect(input.getAttribute("aria-invalid")).toBe("true");

        setError(undefined);
        flush();
        expect(input.getAttribute("aria-describedby")).toBe("medicine-desc counter");
        expect(input.hasAttribute("aria-invalid")).toBe(false);
    });

    test("Combobox's inner input, by its inputId", () => {
        const { container } = render(() => (
            <Subject
                label="Medicine"
                inputId="medicine"
                description="Start typing"
                error="Choose a medicine"
            >
                <Combobox
                    label=""
                    inputId="medicine"
                >
                    <div role="option">Amoxicillin</div>
                </Combobox>
            </Subject>
        ));
        flush();
        const input = screen.getByRole("combobox");
        expect(input.getAttribute("aria-describedby")).toBe("medicine-desc medicine-error");
        expect(input.getAttribute("aria-invalid")).toBe("true");
        expect(container.querySelector(".combobox")!.hasAttribute("aria-describedby")).toBe(false);
    });
});

// tasks.md P86-T3 and P86-T10: the contract Svelte's Field set, the same in every catalog.
describe("Field follows Svelte's contract (P86-T3, P86-T10)", () => {
    const field = (props: Record<string, unknown>) => {
        const { container } = render(() => (
            <Subject
                label=""
                {...props}
            >
                <input id="em" />
            </Subject>
        ));
        flush();
        return container.firstElementChild!;
    };
    const order = (root: Element) => [...root.children].map((el) => el.className || el.localName);

    test("the error is static text the control names, not an alert, with its prefix", () => {
        const root = field({
            label: "Email",
            inputId: "em",
            description: "Hint",
            error: "Wrong",
            errorPrefix: "Error:",
            describedBy: "count",
        });
        expect(root.querySelector('[role="alert"], [aria-live]')).toBeNull();
        expect(root.querySelector("#em-error")!.textContent!.trim()).toBe("Error: Wrong");
        expect(root.querySelector(".field-error-prefix")!.textContent).toBe("Error:");
        expect(root.querySelector("input")!.getAttribute("aria-describedby")).toBe(
            "em-desc em-error count",
        );
        expect(root.getAttribute("data-invalid")).toBe("");
        expect(order(root)).toEqual(["field-label", "field-description", "input", "field-error"]);
    });

    test("errorPosition before puts the error between the hint and the control", () => {
        const root = field({
            label: "Email",
            inputId: "em",
            description: "Hint",
            error: "Wrong",
            errorPosition: "before",
        });
        expect(order(root)).toEqual(["field-label", "field-description", "field-error", "input"]);
    });

    test("required and optional are the consumer's words, read with the label; there is no asterisk", () => {
        const words = { requiredText: "(required)", optionalText: "(optional)" };
        const text = (props: Record<string, unknown>) =>
            field({ label: "Email", ...props })
                .querySelector(".field-label")!
                .textContent!.trim();
        expect(text({ required: true })).toBe("Email");
        expect(text({ required: true, ...words })).toBe("Email (required)");
        expect(text(words)).toBe("Email (optional)");
        expect(field({ label: "Email", required: true }).getAttribute("data-required")).toBe(
            "true",
        );
        expect(field({ label: "Email" }).hasAttribute("data-invalid")).toBe(false);
    });

    test('as="fieldset": named by its legend and described as a whole, not per control', () => {
        const root = field({
            label: "Date of birth",
            inputId: "dob",
            description: "Hint",
            error: "Wrong",
            as: "fieldset",
        });
        expect(root.localName).toBe("fieldset");
        expect(root.querySelector("legend.field-label")!.textContent!.trim()).toBe("Date of birth");
        expect(root.querySelector("label")).toBeNull();
        expect(root.getAttribute("aria-describedby")).toBe("dob-desc dob-error");
        expect(root.querySelector("input")!.hasAttribute("aria-describedby")).toBe(false);
    });

    test("a function child gets the ids once, and they follow the error", () => {
        const [error, setError] = createSignal<string | undefined>(undefined);
        let built = 0;
        const { container } = render(() => (
            <Subject
                label="Email"
                inputId="em"
                error={error()}
            >
                {(f) => {
                    built += 1;
                    return (
                        <input
                            id={f.id}
                            data-ids={f.describedBy}
                            data-bad={f.invalid ? "yes" : "no"}
                        />
                    );
                }}
            </Subject>
        ));
        flush();
        const input = container.querySelector("input")!;
        expect(input.dataset.bad).toBe("no");
        setError("Wrong");
        flush();
        expect(container.querySelector("input")).toBe(input);
        expect(input.dataset.ids).toBe("em-error");
        expect(input.dataset.bad).toBe("yes");
        expect(built).toBe(1);
    });

    test("a caller's aria-describedby on a fieldset is read after the description and the error, not instead", () => {
        const { container } = render(() => (
            <Subject
                label="Contact"
                inputId="c"
                description="Choose one"
                error="Choose"
                as="fieldset"
                aria-describedby="extra"
            >
                x
            </Subject>
        ));
        expect(container.firstElementChild!.getAttribute("aria-describedby")).toBe(
            "c-desc c-error extra",
        );
    });

    test("a caller's aria-describedby on a field goes to its control, or stays with a wrapper that has a role", () => {
        const { container } = render(() => (
            <Subject
                label="Name"
                inputId="n"
                description="Full name"
                aria-describedby="extra"
            >
                <input id="n" />
            </Subject>
        ));
        expect(container.querySelector("input")!.getAttribute("aria-describedby")).toBe(
            "n-desc extra",
        );
        expect(container.firstElementChild!.hasAttribute("aria-describedby")).toBe(false);

        const grouped = render(() => (
            <Subject
                label="Size"
                description="In cm"
                role="group"
                aria-describedby="extra"
            >
                x
            </Subject>
        ));
        expect(grouped.container.firstElementChild!.getAttribute("aria-describedby")).toBe("extra");
    });
});
