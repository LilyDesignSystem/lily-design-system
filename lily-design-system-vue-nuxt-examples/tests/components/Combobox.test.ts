import { fireEvent, render, screen, waitFor } from "@testing-library/vue";
import { describe, expect, test } from "vitest";
import { nextTick } from "vue";

import Subject from "../../components/Combobox.vue";

describe("Combobox", () => {
    test("renders a combobox input", () => {
        render(Subject, {
            props: { label: "Fruit" },
            slots: { default: "<div role='option'>Apple</div>" },
        });
        expect(screen.getByRole("combobox")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(Subject, {
            props: { label: "Search fruit" },
            slots: { default: "<div role='option'>Apple</div>" },
        });
        expect(screen.getByRole("combobox", { name: "Search fruit" })).toBeTruthy();
    });

    test("listbox hidden when closed", () => {
        render(Subject, {
            props: { label: "Fruit", open: false },
            slots: { default: "<div role='option'>Apple</div>" },
        });
        expect(screen.queryByRole("listbox")).toBeNull();
    });

    test("listbox shown when open", () => {
        render(Subject, {
            props: { label: "Fruit", open: true },
            slots: { default: "<div role='option'>Apple</div>" },
        });
        expect(screen.getByRole("listbox")).toBeTruthy();
    });

    test("has aria-expanded", () => {
        render(Subject, {
            props: { label: "Fruit", open: true },
            slots: { default: "<div role='option'>Apple</div>" },
        });
        expect(screen.getByRole("combobox").getAttribute("aria-expanded")).toBe("true");
    });

    test("describedBy and invalid reach the input, not the wrapper (P96-T17)", () => {
        render(Subject, {
            props: {
                label: "Person",
                describedBy: "person-desc person-error",
                invalid: true,
                "data-testid": "cb",
            },
            slots: { default: "<div role='option'>Apple</div>" },
        });
        const input = screen.getByRole("combobox");
        expect(input.getAttribute("aria-describedby")).toBe("person-desc person-error");
        expect(input.getAttribute("aria-invalid")).toBe("true");
        const wrapper = screen.getByTestId("cb");
        expect(wrapper.hasAttribute("aria-describedby")).toBe(false);
        expect(wrapper.hasAttribute("aria-invalid")).toBe(false);
    });

    test("no describedBy or invalid renders neither attribute", () => {
        render(Subject, {
            props: { label: "Fruit" },
            slots: { default: "<div role='option'>Apple</div>" },
        });
        const input = screen.getByRole("combobox");
        expect(input.hasAttribute("aria-describedby")).toBe(false);
        expect(input.hasAttribute("aria-invalid")).toBe(false);
    });

    test("passes through attributes", () => {
        render(Subject, {
            props: { label: "F", "data-testid": "cb" },
            slots: { default: "<div role='option'>Apple</div>" },
        });
        expect(screen.getByTestId("cb")).toBeTruthy();
    });

    test("Escape closes the listbox", async () => {
        const { emitted } = render(Subject, {
            props: { label: "Fruit", open: true },
            slots: { default: "<div role='option'>Apple</div>" },
        });
        await fireEvent.keyDown(screen.getByRole("combobox"), { key: "Escape" });
        expect(emitted()["update:open"]).toEqual([[false]]);
    });

    test("announces the consumer's count when typing pauses, and says when nothing matches", async () => {
        const { rerender } = render(Subject, {
            props: {
                label: "Medicine",
                open: true,
                resultCount: 4,
                resultsLabel: (n: number) => `${n} matches`,
                noResultsLabel: "No matches",
                statusDelay: 0,
            },
        });
        // waitFor, not a fixed sleep: under a loaded CI machine a 10 ms sleep could finish before the status timer.
        const status = screen.getByRole("status");
        await waitFor(() => expect(status.textContent?.trim()).toBe("4 matches"));
        await rerender({ resultCount: 0 });
        await waitFor(() => expect(status.textContent?.trim()).toBe("No matches"));
    });

    // P96-T45: with a name, the chosen option's value goes with the form, not the words in the field.
    describe("as a form field (P96-T45)", () => {
        const option = "<div role='option' data-value='amoxicillin'>Amoxicillin</div>";

        test("typing immediately after reset wins over pending restoration", async () => {
            const form = document.createElement("form");
            document.body.append(form);
            render(Subject, {
                container: form,
                props: { label: "Medicine", name: "medicine" },
                slots: { default: option },
            });
            const input = screen.getByRole("combobox") as HTMLInputElement;

            form.reset();
            await fireEvent.input(input, { target: { value: "fresh" } });
            await new Promise((resolve) => setTimeout(resolve, 0));
            await nextTick();
            expect(input.value).toBe("fresh");
            expect(new FormData(form).get("medicine")).toBe("");
            form.remove();
        });

        test("reset drops a stale highlight before Enter and preserves fresh arrow navigation", async () => {
            const form = document.createElement("form");
            document.body.append(form);
            render(Subject, {
                container: form,
                props: { label: "Medicine", name: "medicine" },
                slots: { default: option },
            });
            const input = screen.getByRole("combobox") as HTMLInputElement;

            await fireEvent.keyDown(input, { key: "ArrowDown" });
            form.reset();
            await fireEvent.keyDown(input, { key: "Enter" });
            await new Promise((resolve) => setTimeout(resolve, 0));
            expect(new FormData(form).get("medicine")).toBe("");
            expect(input.hasAttribute("aria-activedescendant")).toBe(false);
            expect(input.getAttribute("aria-expanded")).toBe("false");
            form.reset();
            await fireEvent.keyDown(input, { key: "ArrowDown" });

            await new Promise((resolve) => setTimeout(resolve, 0));
            await nextTick();

            expect(input.getAttribute("aria-expanded")).toBe("true");
            expect(input.getAttribute("aria-activedescendant")).toBeTruthy();
            form.remove();
        });

        test("choosing an option immediately after reset wins over pending restoration", async () => {
            const form = document.createElement("form");
            document.body.append(form);
            render(Subject, {
                container: form,
                props: { label: "Medicine", name: "medicine" },
                slots: { default: option },
            });
            const input = screen.getByRole("combobox") as HTMLInputElement;

            form.reset();
            await fireEvent.keyDown(input, { key: "ArrowDown" });
            await fireEvent.keyDown(input, { key: "Enter" });
            await new Promise((resolve) => setTimeout(resolve, 0));
            await nextTick();
            expect(new FormData(form).get("medicine")).toBe("amoxicillin");
            form.remove();
        });

        test("sends the chosen option's data-value, clears it when the person types, and a reset restores it", async () => {
            const form = document.createElement("form");
            document.body.append(form);
            render(Subject, {
                container: form,
                props: { label: "Medicine", name: "medicine" },
                slots: { default: option },
            });
            expect(new FormData(form).get("medicine")).toBe("");
            const input = screen.getByRole("combobox") as HTMLInputElement;
            await fireEvent.keyDown(input, { key: "ArrowDown" });
            await fireEvent.keyDown(input, { key: "Enter" });
            await nextTick();
            expect(new FormData(form).get("medicine")).toBe("amoxicillin");

            await fireEvent.update(input, "amox");
            expect(new FormData(form).get("medicine")).toBe("");

            await fireEvent.keyDown(input, { key: "ArrowDown" });
            await fireEvent.keyDown(input, { key: "Enter" });
            await nextTick();
            expect(new FormData(form).get("medicine")).toBe("amoxicillin");
            form.reset();
            await new Promise((resolve) => setTimeout(resolve, 0));
            await nextTick();
            expect(new FormData(form).get("medicine")).toBe("");
            expect(input.value).toBe("");
            form.remove();
        });

        test("a selection given first is sent, and is what a reset returns to", async () => {
            const form = document.createElement("form");
            document.body.append(form);
            render(Subject, {
                container: form,
                props: {
                    label: "Medicine",
                    name: "medicine",
                    modelValue: "Amoxicillin",
                    selected: "amoxicillin",
                },
                slots: { default: option },
            });
            const input = screen.getByRole("combobox") as HTMLInputElement;
            expect(new FormData(form).get("medicine")).toBe("amoxicillin");
            await fireEvent.update(input, "x");
            expect(new FormData(form).get("medicine")).toBe("");
            form.reset();
            await new Promise((resolve) => setTimeout(resolve, 0));
            await nextTick();
            expect(new FormData(form).get("medicine")).toBe("amoxicillin");
            expect(input.value).toBe("Amoxicillin");
            form.remove();
        });

        test("without a name there is no hidden input", () => {
            const { container } = render(Subject, {
                props: { label: "Medicine" },
                slots: { default: option },
            });
            expect(container.querySelector('input[type="hidden"]')).toBeNull();
        });

        test("inputId names the inner input", () => {
            render(Subject, {
                props: { label: "Medicine", inputId: "medicine" },
                slots: { default: option },
            });
            expect(screen.getByRole("combobox").id).toBe("medicine");
        });
    });
});
