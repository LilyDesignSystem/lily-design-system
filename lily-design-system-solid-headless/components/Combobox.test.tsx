import { fireEvent, render, screen, waitFor } from "./test-utils";
import { createSignal, flush } from "solid-js";
import { describe, expect, test, vi } from "vitest";

import Subject from "./Combobox";

describe("Combobox", () => {
    test("renders a combobox input", () => {
        render(() => <Subject label="Fruit">Content</Subject>);
        expect(screen.getByRole("combobox")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(() => <Subject label="Search fruit">Content</Subject>);
        expect(screen.getByRole("combobox", { name: "Search fruit" })).toBeTruthy();
    });

    test("listbox hidden when closed", () => {
        render(() => (
            <Subject
                label="Fruit"
                open={false}
            >
                Content
            </Subject>
        ));
        expect(screen.queryByRole("listbox")).toBeNull();
    });

    test("listbox shown when open", () => {
        render(() => (
            <Subject
                label="Fruit"
                open
            >
                Content
            </Subject>
        ));
        expect(screen.getByRole("listbox")).toBeTruthy();
    });

    test("has aria-expanded", () => {
        render(() => (
            <Subject
                label="Fruit"
                open
            >
                Content
            </Subject>
        ));
        expect(screen.getByRole("combobox").getAttribute("aria-expanded")).toBe("true");
    });

    test("describedBy and invalid reach the input, not the wrapper (P96-T17)", () => {
        render(() => (
            <Subject
                label="Person"
                describedBy="person-desc person-error"
                invalid
                data-testid="cb"
            >
                Content
            </Subject>
        ));
        const input = screen.getByRole("combobox");
        expect(input.getAttribute("aria-describedby")).toBe("person-desc person-error");
        expect(input.getAttribute("aria-invalid")).toBe("true");
        const wrapper = screen.getByTestId("cb");
        expect(wrapper.hasAttribute("aria-describedby")).toBe(false);
        expect(wrapper.hasAttribute("aria-invalid")).toBe(false);
    });

    test("no describedBy or invalid renders neither attribute", () => {
        render(() => <Subject label="Fruit">Content</Subject>);
        const input = screen.getByRole("combobox");
        expect(input.hasAttribute("aria-describedby")).toBe(false);
        expect(input.hasAttribute("aria-invalid")).toBe(false);
    });

    test("passes through attributes", () => {
        render(() => (
            <Subject
                label="F"
                data-testid="cb"
            >
                Content
            </Subject>
        ));
        expect(screen.getByTestId("cb")).toBeTruthy();
    });

    test("Escape asks to close the listbox", () => {
        const onOpenChange = vi.fn();
        render(() => (
            <Subject
                label="Fruit"
                open
                onOpenChange={onOpenChange}
            >
                <div role="option">Apple</div>
            </Subject>
        ));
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
        const [count, setCount] = createSignal(4);
        render(() => (
            <Subject
                {...props}
                resultCount={count()}
            >
                {count() > 0 ? <div role="option">Aspirin</div> : null}
            </Subject>
        ));
        // waitFor, not a fixed sleep: under a loaded CI machine a 10 ms sleep could finish before the status timer.
        const status = screen.getByRole("status");
        await waitFor(() => expect(status.textContent).toBe("4 matches"));
        setCount(0);
        flush();
        await waitFor(() => expect(status.textContent).toBe("No matches"));
    });

    // P96-T45: with a name, the chosen option's value goes with the form, not the words in the field.
    describe("as a form field (P96-T45)", () => {
        function Host(props: { value?: string; selected?: string; name?: string }) {
            const [value, setValue] = createSignal(props.value ?? "");
            const [open, setOpen] = createSignal(false);
            return (
                <form>
                    <Subject
                        label="Medicine"
                        name={props.name}
                        value={value()}
                        onChange={setValue}
                        open={open()}
                        onOpenChange={setOpen}
                        selected={props.selected}
                    >
                        <div
                            role="option"
                            data-value="amoxicillin"
                        >
                            Amoxicillin
                        </div>
                    </Subject>
                </form>
            );
        }
        const choose = async (input: HTMLElement) => {
            fireEvent.keyDown(input, { key: "ArrowDown" });
            flush();
            fireEvent.keyDown(input, { key: "Enter" });
            flush();
        };
        const settle = async () => {
            await new Promise((resolve) => setTimeout(resolve, 0));
            flush();
        };

        test("typing immediately after reset wins over pending restoration", async () => {
            const { container } = render(() => <Host name="medicine" />);
            const form = container.querySelector("form")!;
            const input = screen.getByRole("combobox") as HTMLInputElement;

            form.reset();
            fireEvent.input(input, { target: { value: "fresh" } });
            flush();
            await settle();
            expect(input.value).toBe("fresh");
            expect(new FormData(form).get("medicine")).toBe("");
        });

        test("reset drops a stale highlight before Enter and preserves fresh arrow navigation", async () => {
            const { container } = render(() => <Host name="medicine" />);
            const form = container.querySelector("form")!;
            const input = screen.getByRole("combobox") as HTMLInputElement;

            fireEvent.keyDown(input, { key: "ArrowDown" });
            await settle();
            form.reset();
            fireEvent.keyDown(input, { key: "Enter" });
            await settle();
            expect(new FormData(form).get("medicine")).toBe("");
            expect(input.hasAttribute("aria-activedescendant")).toBe(false);
            expect(input.getAttribute("aria-expanded")).toBe("false");
            form.reset();
            fireEvent.keyDown(input, { key: "ArrowDown" });
            await settle();

            expect(input.getAttribute("aria-expanded")).toBe("true");
            expect(input.getAttribute("aria-activedescendant")).toBeTruthy();
        });

        test("choosing an option immediately after reset wins over pending restoration", async () => {
            const { container } = render(() => <Host name="medicine" />);
            const form = container.querySelector("form")!;
            const input = screen.getByRole("combobox") as HTMLInputElement;

            form.reset();
            await choose(input);
            await settle();
            expect(new FormData(form).get("medicine")).toBe("amoxicillin");
        });

        test("sends the chosen option's data-value, clears it when the person types, and a reset restores it", async () => {
            const { container } = render(() => <Host name="medicine" />);
            const form = container.querySelector("form")!;
            expect(new FormData(form).get("medicine")).toBe("");
            const input = screen.getByRole("combobox") as HTMLInputElement;
            await choose(input);
            expect(new FormData(form).get("medicine")).toBe("amoxicillin");

            fireEvent.input(input, { target: { value: "amox" } });
            flush();
            expect(new FormData(form).get("medicine")).toBe("");

            await choose(input);
            expect(new FormData(form).get("medicine")).toBe("amoxicillin");
            form.reset();
            await settle();
            expect(new FormData(form).get("medicine")).toBe("");
            expect(input.value).toBe("");
        });

        test("a selection given first is sent, and is what a reset returns to", async () => {
            const { container } = render(() => (
                <Host
                    name="medicine"
                    value="Amoxicillin"
                    selected="amoxicillin"
                />
            ));
            const form = container.querySelector("form")!;
            const input = screen.getByRole("combobox") as HTMLInputElement;
            expect(new FormData(form).get("medicine")).toBe("amoxicillin");
            fireEvent.input(input, { target: { value: "x" } });
            flush();
            expect(new FormData(form).get("medicine")).toBe("");
            form.reset();
            await settle();
            expect(new FormData(form).get("medicine")).toBe("amoxicillin");
            expect(input.value).toBe("Amoxicillin");
        });

        test("without a name there is no hidden input, and inputId names the inner input", () => {
            const { container } = render(() => (
                <Subject
                    label="Medicine"
                    inputId="medicine"
                >
                    Content
                </Subject>
            ));
            expect(container.querySelector('input[type="hidden"]')).toBeNull();
            expect(screen.getByRole("combobox").id).toBe("medicine");
        });
    });

    // A real key press runs microtasks between listeners, so the framework can draw between the component's own listener and
    // its handler, and write the old text back; jsdom never does. A listener between them forces that draw (tasks.md P96-T77).
    test("keeps the first keystroke when Solid draws before its own handler", () => {
        const { container } = render(() => <Subject label="Fruit">Content</Subject>);
        container.querySelector(".combobox")!.addEventListener("input", () => flush());
        const input = screen.getByRole("combobox") as HTMLInputElement;
        fireEvent.input(input, { target: { value: "a" } });
        flush();
        expect(input.value).toBe("a");
        expect(input.getAttribute("aria-expanded")).toBe("true");
    });
});
