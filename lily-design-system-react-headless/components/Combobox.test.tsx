import React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";

import Subject from "./Combobox";

describe("Combobox", () => {
    test("renders a combobox input", () => {
        render(<Subject label="Fruit">Content</Subject>);
        expect(screen.getByRole("combobox")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(<Subject label="Search fruit">Content</Subject>);
        expect(screen.getByRole("combobox", { name: "Search fruit" })).toBeTruthy();
    });

    test("listbox hidden when closed", () => {
        render(
            <Subject
                label="Fruit"
                open={false}
            >
                Content
            </Subject>,
        );
        expect(screen.queryByRole("listbox")).toBeNull();
    });

    test("listbox shown when open", () => {
        render(
            <Subject
                label="Fruit"
                open
            >
                Content
            </Subject>,
        );
        expect(screen.getByRole("listbox")).toBeTruthy();
    });

    test("has aria-expanded", () => {
        render(
            <Subject
                label="Fruit"
                open
            >
                Content
            </Subject>,
        );
        expect(screen.getByRole("combobox").getAttribute("aria-expanded")).toBe("true");
    });

    test("describedBy and invalid reach the input, not the wrapper (P96-T17)", () => {
        render(
            <Subject
                label="Person"
                describedBy="person-desc person-error"
                invalid
                data-testid="cb"
            >
                Content
            </Subject>,
        );
        const input = screen.getByRole("combobox");
        expect(input.getAttribute("aria-describedby")).toBe("person-desc person-error");
        expect(input.getAttribute("aria-invalid")).toBe("true");
        const wrapper = screen.getByTestId("cb");
        expect(wrapper.hasAttribute("aria-describedby")).toBe(false);
        expect(wrapper.hasAttribute("aria-invalid")).toBe(false);
    });

    test("no describedBy or invalid renders neither attribute", () => {
        render(<Subject label="Fruit">Content</Subject>);
        const input = screen.getByRole("combobox");
        expect(input.hasAttribute("aria-describedby")).toBe(false);
        expect(input.hasAttribute("aria-invalid")).toBe(false);
    });

    test("passes through attributes", () => {
        render(
            <Subject
                label="F"
                data-testid="cb"
            >
                Content
            </Subject>,
        );
        expect(screen.getByTestId("cb")).toBeTruthy();
    });

    test("Escape asks to close the listbox", () => {
        const onOpenChange = vi.fn();
        render(
            <Subject
                label="Fruit"
                open
                onOpenChange={onOpenChange}
            >
                <div role="option">Apple</div>
            </Subject>,
        );
        fireEvent.keyDown(screen.getByRole("combobox"), { key: "Escape" });
        expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    test("announces the consumer's count when typing pauses, and says when nothing matches", async () => {
        const props = {
            label: "Medicine",
            open: true,
            resultsLabel: (n: number) => `${n} matches`,
            noResultsLabel: "No matches",
            statusDelay: 0,
        };
        const { rerender } = render(
            <Subject
                {...props}
                resultCount={4}
            >
                <div role="option">Aspirin</div>
            </Subject>,
        );
        // waitFor, not a fixed sleep: under a loaded CI machine a 10 ms sleep could finish before the status timer.
        const status = screen.getByRole("status");
        await waitFor(() => expect(status.textContent).toBe("4 matches"));
        rerender(
            <Subject
                {...props}
                resultCount={0}
            >
                {null}
            </Subject>,
        );
        await waitFor(() => expect(status.textContent).toBe("No matches"));
    });
});

// P96-T45: with a name, the chosen option's value goes with the form, not the words in the field.
describe("Combobox as a form field (P96-T45)", () => {
    function Host({
        initial = "",
        initialSelected = "",
    }: {
        initial?: string;
        initialSelected?: string;
    }) {
        const [value, setValue] = React.useState(initial);
        const [open, setOpen] = React.useState(false);
        return (
            <form>
                <Subject
                    label="Medicine"
                    name="medicine"
                    value={value}
                    onChange={setValue}
                    open={open}
                    onOpenChange={setOpen}
                    selected={initialSelected}
                >
                    <div
                        role="option"
                        aria-selected="false"
                        data-value="amoxicillin"
                    >
                        Amoxicillin
                    </div>
                </Subject>
            </form>
        );
    }

    test("typing immediately after reset wins over pending restoration", async () => {
        const { container } = render(<Host />);
        const form = container.querySelector("form")!;
        const input = screen.getByRole("combobox") as HTMLInputElement;

        form.reset();
        fireEvent.input(input, { target: { value: "fresh" } });
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 0));
        });
        expect(input.value).toBe("fresh");
        expect(new FormData(form).get("medicine")).toBe("");
    });

    test("reset drops a stale highlight before Enter and preserves fresh arrow navigation", async () => {
        const { container } = render(<Host />);
        const form = container.querySelector("form")!;
        const input = screen.getByRole("combobox") as HTMLInputElement;

        fireEvent.keyDown(input, { key: "ArrowDown" });
        form.reset();
        fireEvent.keyDown(input, { key: "Enter" });
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 0));
        });
        expect(new FormData(form).get("medicine")).toBe("");
        expect(input.hasAttribute("aria-activedescendant")).toBe(false);
        expect(input.getAttribute("aria-expanded")).toBe("false");
        form.reset();
        fireEvent.keyDown(input, { key: "ArrowDown" });

        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 0));
        });

        expect(input.getAttribute("aria-expanded")).toBe("true");
        expect(input.getAttribute("aria-activedescendant")).toBeTruthy();
    });

    test("choosing an option immediately after reset wins over pending restoration", async () => {
        const { container } = render(<Host />);
        const form = container.querySelector("form")!;
        const input = screen.getByRole("combobox") as HTMLInputElement;

        form.reset();
        fireEvent.keyDown(input, { key: "ArrowDown" });
        fireEvent.keyDown(input, { key: "Enter" });
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 0));
        });
        expect(new FormData(form).get("medicine")).toBe("amoxicillin");
    });

    test("sends the chosen option's data-value, clears it when the person types, and a reset restores it", async () => {
        const { container } = render(<Host />);
        const form = container.querySelector("form")!;
        const input = screen.getByRole("combobox") as HTMLInputElement;
        expect(new FormData(form).get("medicine")).toBe("");
        fireEvent.keyDown(input, { key: "ArrowDown" });
        fireEvent.keyDown(input, { key: "Enter" });
        expect(new FormData(form).get("medicine")).toBe("amoxicillin");
        fireEvent.change(input, { target: { value: "amox" } });
        expect(new FormData(form).get("medicine")).toBe("");
        fireEvent.keyDown(input, { key: "ArrowDown" });
        fireEvent.keyDown(input, { key: "Enter" });
        form.reset();
        await waitFor(() => expect(new FormData(form).get("medicine")).toBe(""));
        expect(input.value).toBe("");
    });

    test("a selection given first is sent and is what a reset returns to", async () => {
        const { container } = render(
            <Host
                initial="Amoxicillin"
                initialSelected="amoxicillin"
            />,
        );
        const form = container.querySelector("form")!;
        const input = screen.getByRole("combobox") as HTMLInputElement;
        expect(new FormData(form).get("medicine")).toBe("amoxicillin");
        fireEvent.change(input, { target: { value: "x" } });
        expect(new FormData(form).get("medicine")).toBe("");
        form.reset();
        await waitFor(() => expect(new FormData(form).get("medicine")).toBe("amoxicillin"));
        expect(input.value).toBe("Amoxicillin");
    });

    test("without a name there is no hidden input; inputId goes on the inner input", () => {
        const { container } = render(
            <Subject
                label="Medicine"
                inputId="medicine"
            >
                Content
            </Subject>,
        );
        expect(container.querySelector('input[type="hidden"]')).toBeNull();
        expect(screen.getByRole("combobox").id).toBe("medicine");
    });
});
