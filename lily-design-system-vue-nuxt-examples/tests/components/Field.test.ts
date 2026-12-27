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

// tasks.md P86-T3 and P86-T10: the contract Svelte's Field set, the same in every catalog.
describe("Field follows Svelte's contract (P86-T3, P86-T10)", () => {
    const field = (props: Record<string, unknown>) =>
        render(Subject, { props: { label: "", ...props }, slots: { default: '<input id="em" />' } })
            .container.firstElementChild!;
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

    test("the slot receives the ids and the error state", () => {
        const { container } = render(Subject, {
            props: { label: "Email", inputId: "em", error: "Wrong" },
            slots: {
                default:
                    '<template #default="f"><input :id="f.id" :data-ids="f.describedBy" :data-bad="f.invalid" /></template>',
            },
        });
        const input = container.querySelector("input")!;
        expect([input.id, input.dataset.ids, input.dataset.bad]).toEqual([
            "em",
            "em-error",
            "true",
        ]);
    });

    test("a caller's aria-describedby on a fieldset is read after the description and the error, not instead", () => {
        const { container } = render(Subject, {
            props: {
                label: "Contact",
                inputId: "c",
                description: "Choose one",
                error: "Choose",
                as: "fieldset",
            },
            attrs: { "aria-describedby": "extra" },
            slots: { default: "x" },
        });
        expect(container.firstElementChild!.getAttribute("aria-describedby")).toBe(
            "c-desc c-error extra",
        );
    });

    test("a caller's aria-describedby on a field goes to its control, or stays with a wrapper that has a role", async () => {
        const { container } = render(Subject, {
            props: { label: "Name", inputId: "n", description: "Full name" },
            attrs: { "aria-describedby": "extra" },
            slots: { default: '<input id="n" />' },
        });
        await nextTick();
        expect(container.querySelector("input")!.getAttribute("aria-describedby")).toBe(
            "n-desc extra",
        );
        expect(container.firstElementChild!.hasAttribute("aria-describedby")).toBe(false);

        // A change made by the caller later reaches the control too.
        const changing = render(Subject, {
            props: { label: "Weight", inputId: "w", "aria-describedby": "kg" },
            slots: { default: '<input id="w" />' },
        });
        await changing.rerender({ "aria-describedby": "lb" });
        await nextTick();
        expect(changing.container.querySelector("input")!.getAttribute("aria-describedby")).toBe(
            "lb",
        );

        const grouped = render(Subject, {
            props: { label: "Size", description: "In cm" },
            attrs: { role: "group", "aria-describedby": "extra" },
            slots: { default: "x" },
        });
        expect(grouped.container.firstElementChild!.getAttribute("aria-describedby")).toBe("extra");
    });
});
