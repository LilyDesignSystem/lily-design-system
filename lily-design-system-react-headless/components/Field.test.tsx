import { createRef } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, test } from "vitest";

import Combobox from "./Combobox";
import Subject from "./Field";

describe("Field", () => {
    test("renders label", () => {
        render(<Subject label="Name">input</Subject>);
        expect(screen.getByText("Name")).toBeTruthy();
    });

    test("renders description", () => {
        render(
            <Subject
                label="Name"
                description="Full name"
            >
                input
            </Subject>,
        );
        expect(screen.getByText("Full name")).toBeTruthy();
    });

    test("renders error with alert role", () => {
        render(
            <Subject
                label="Name"
                error="Required"
            >
                input
            </Subject>,
        );
        expect(screen.getByRole("alert").textContent).toBe("Required");
    });

    test("shows required indicator", () => {
        render(
            <Subject
                label="Name"
                required
            >
                input
            </Subject>,
        );
        expect(screen.getByText("*")).toBeTruthy();
    });

    test("required indicator is aria-hidden", () => {
        render(
            <Subject
                label="Name"
                required
            >
                input
            </Subject>,
        );
        expect(screen.getByText("*").closest("[aria-hidden]")).toBeTruthy();
    });

    test("passes through attributes", () => {
        render(
            <Subject
                label="N"
                data-testid="f"
            >
                C
            </Subject>,
        );
        expect(screen.getByTestId("f")).toBeTruthy();
    });
});

// P96-T46: the control takes only the id; Field links the description and error itself.
describe("Field links its words to the control it wraps (P96-T46)", () => {
    test("description and error first, the consumer's own id kept, aria-invalid while an error is shown", async () => {
        const { rerender } = render(
            <Subject
                label="Medicine"
                inputId="medicine"
                description="As on the label"
                error="Choose a medicine"
            >
                <input
                    id="medicine"
                    aria-describedby="counter"
                />
            </Subject>,
        );
        const input = screen.getByRole("textbox");
        expect(input.getAttribute("aria-describedby")).toBe("medicine-desc medicine-error counter");
        expect(input.getAttribute("aria-invalid")).toBe("true");
        rerender(
            <Subject
                label="Medicine"
                inputId="medicine"
                description="As on the label"
            >
                <input
                    id="medicine"
                    aria-describedby="counter"
                />
            </Subject>,
        );
        await waitFor(() =>
            expect(input.getAttribute("aria-describedby")).toBe("medicine-desc counter"),
        );
        expect(input.hasAttribute("aria-invalid")).toBe(false);
    });

    test("Combobox's inner input, by its inputId", () => {
        const { container } = render(
            <Subject
                label="Medicine"
                inputId="medicine"
                error="Choose a medicine"
            >
                <Combobox
                    label=""
                    inputId="medicine"
                >
                    <div
                        role="option"
                        aria-selected="false"
                    >
                        Amoxicillin
                    </div>
                </Combobox>
            </Subject>,
        );
        const input = screen.getByRole("combobox");
        expect(input.getAttribute("aria-describedby")).toBe("medicine-error");
        expect(input.getAttribute("aria-invalid")).toBe("true");
        expect(container.querySelector(".combobox")!.hasAttribute("aria-describedby")).toBe(false);
    });
});

describe("Field render-prop children and errorPrefix (tasks.md P96-T53, as in the Svelte catalog)", () => {
    test("a function child receives the id, the description and error ids, and the error state", () => {
        const seen: unknown[] = [];
        render(
            <Subject
                label="Email"
                inputId="email"
                description="We reply here"
                error="Enter an email address"
            >
                {(f) => {
                    seen.push(f);
                    return (
                        <input
                            id={f.id}
                            aria-describedby={f.describedBy}
                            aria-invalid={f.invalid || undefined}
                        />
                    );
                }}
            </Subject>,
        );
        expect(seen[seen.length - 1]).toEqual({
            id: "email",
            describedBy: "email-desc email-error",
            invalid: true,
        });
        const input = screen.getByLabelText("Email");
        expect(input.getAttribute("aria-describedby")).toBe("email-desc email-error");
        expect(input.getAttribute("aria-invalid")).toBe("true");
    });

    test("without description or error, describedBy is undefined and invalid false", () => {
        const seen: unknown[] = [];
        render(
            <Subject label="Name">
                {(f) => {
                    seen.push(f);
                    return <input id={f.id} />;
                }}
            </Subject>,
        );
        const last = seen[seen.length - 1] as {
            id: string;
            describedBy: unknown;
            invalid: boolean;
        };
        expect(last.describedBy).toBeUndefined();
        expect(last.invalid).toBe(false);
        expect(screen.getByLabelText("Name").id).toBe(last.id);
    });

    test("errorPrefix is read before the error, in its own field-error-prefix span", () => {
        const { container } = render(
            <Subject
                label="Email"
                error="Enter an email address"
                errorPrefix="Gwall:"
            >
                {(f) => <input id={f.id} />}
            </Subject>,
        );
        const error = container.querySelector(".field-error")!;
        expect(error.textContent).toBe("Gwall: Enter an email address");
        expect(error.querySelector(".field-error-prefix")?.textContent).toBe("Gwall:");
    });

    test("no errorPrefix, no prefix span", () => {
        const { container } = render(
            <Subject
                label="Email"
                error="Enter an email address"
            >
                <input />
            </Subject>,
        );
        expect(container.querySelector(".field-error-prefix")).toBeNull();
        expect(container.querySelector(".field-error")?.textContent).toBe("Enter an email address");
    });
});

// A ref the consumer passes (React 19 ref as a prop) used to replace Field's own through ...restProps, so its effect read
// a null root and threw ("Cannot read properties of null (reading 'ownerDocument')"), and Next showed its error page.
// That is what failed the React examples' axe check on /people-picker (CI run 50130863824).
describe("Field with a consumer ref", () => {
    test("hands the wrapper to the consumer's ref and still links the control", () => {
        const ref = createRef<HTMLDivElement>();
        const { container } = render(
            <Subject
                ref={ref}
                label="Name"
                description="Full name"
                inputId="name"
            >
                <input id="name" />
            </Subject>,
        );
        expect(ref.current).toBe(container.querySelector(".field"));
        expect(container.querySelector("#name")!.getAttribute("aria-describedby")).toBe(
            "name-desc",
        );
    });

    test("calls a callback ref with the wrapper", () => {
        let got: HTMLDivElement | null = null;
        const { container } = render(
            <Subject
                ref={(node: HTMLDivElement | null) => {
                    got = node;
                }}
                label="Name"
            >
                <input />
            </Subject>,
        );
        expect(got).toBe(container.querySelector(".field"));
    });
});
