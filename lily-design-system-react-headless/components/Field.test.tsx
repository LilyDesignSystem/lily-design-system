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
