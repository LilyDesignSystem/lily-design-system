import { render, screen } from "@testing-library/vue";
import { describe, expect, test } from "vitest";
import { defineComponent, nextTick } from "vue";
import Combobox from "../../components/Combobox.vue";

import Subject from "../../components/Field.vue";

describe("Field", () => {
    test("renders label", () => {
        render(Subject, { props: { label: "Name" }, slots: { default: "input" } });
        expect(screen.getByText("Name")).toBeTruthy();
    });

    test("renders description", () => {
        render(Subject, {
            props: { label: "Name", description: "Full name" },
            slots: { default: "input" },
        });
        expect(screen.getByText("Full name")).toBeTruthy();
    });

    test("renders error with alert role", () => {
        render(Subject, {
            props: { label: "Name", error: "Required" },
            slots: { default: "input" },
        });
        expect(screen.getByRole("alert").textContent).toBe("Required");
    });

    test("shows required indicator", () => {
        render(Subject, { props: { label: "Name", required: true }, slots: { default: "input" } });
        expect(screen.getByText("*")).toBeTruthy();
    });

    test("required indicator is aria-hidden", () => {
        render(Subject, { props: { label: "Name", required: true }, slots: { default: "input" } });
        expect(screen.getByText("*").closest("[aria-hidden]")).toBeTruthy();
    });

    test("passes through attributes", () => {
        render(Subject, { props: { label: "N", "data-testid": "f" }, slots: { default: "C" } });
        expect(screen.getByTestId("f")).toBeTruthy();
    });
});

// P96-T46: the control takes only the id; Field links the description and the error itself, after none of the
// consumer's own ids are lost, and marks it aria-invalid while an error is shown.
describe("links its words to the control it wraps (P96-T46)", () => {
    const control = '<input id="medicine" aria-describedby="counter" />';

    test("a native input: description and error first, the consumer's own id kept", async () => {
        const { rerender } = render(Subject, {
            props: {
                label: "Medicine",
                inputId: "medicine",
                description: "As on the label",
                error: "Choose a medicine",
            },
            slots: { default: control },
        });
        const input = screen.getByLabelText("Medicine");
        expect(input.getAttribute("aria-describedby")).toBe("medicine-desc medicine-error counter");
        expect(input.getAttribute("aria-invalid")).toBe("true");

        await rerender({
            label: "Medicine",
            inputId: "medicine",
            description: "As on the label",
            error: undefined,
        });
        await nextTick();
        expect(input.getAttribute("aria-describedby")).toBe("medicine-desc counter");
        expect(input.hasAttribute("aria-invalid")).toBe(false);
    });

    test("Combobox's inner input, by its inputId", async () => {
        const Host = defineComponent({
            components: { Field: Subject, Combobox },
            template: `<Field label="Medicine" input-id="medicine" description="Start typing" error="Choose a medicine">
                <Combobox label="" input-id="medicine"><div role="option">Amoxicillin</div></Combobox>
            </Field>`,
        });
        const { container } = render(Host);
        await nextTick();
        const input = screen.getByRole("combobox");
        expect(input.getAttribute("aria-describedby")).toBe("medicine-desc medicine-error");
        expect(input.getAttribute("aria-invalid")).toBe("true");
        expect(container.querySelector(".combobox")!.hasAttribute("aria-describedby")).toBe(false);
    });
});
