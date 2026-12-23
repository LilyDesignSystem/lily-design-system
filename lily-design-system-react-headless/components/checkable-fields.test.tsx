import { createRef } from "react";
import { render, fireEvent, screen, waitFor } from "@testing-library/react";
import { test, expect, vi } from "vitest";
import RadioInput from "./RadioInput";
import CheckboxInput from "./CheckboxInput";
import CheckboxGroup from "./CheckboxGroup";
import RadioGroup from "./RadioGroup";
import Label from "./Label";
import Fieldset from "./Fieldset";

test("a consumer ref and the checkbox reset listener follow the same external form", async () => {
    const ref = createRef<HTMLInputElement>();
    const change = vi.fn();
    const { unmount } = render(
        <>
            <form
                id="order"
                aria-label="Order"
            />
            <CheckboxInput
                ref={ref}
                form="order"
                name="repeat"
                label="Repeat"
                onChange={change}
            />
        </>,
    );
    const input = screen.getByRole("checkbox");
    expect(ref.current).toBe(input);
    const form = screen.getByRole("form") as HTMLFormElement;
    fireEvent.click(input);
    form.addEventListener("reset", (e) => e.preventDefault(), { once: true });
    form.reset();
    await Promise.resolve();
    expect(new FormData(form).has("repeat")).toBe(true);
    form.reset();
    await waitFor(() => expect(change.mock.calls).toEqual([[true], [false]]));
    expect(ref.current!.checked).toBe(false);
    unmount();
    expect(ref.current).toBeNull();
});
test("a checkbox callback ref keeps its cleanup while reset still reports the original state", async () => {
    const cleanup = vi.fn(),
        ref = vi.fn(() => cleanup),
        change = vi.fn();
    const { unmount, container } = render(
        <form>
            <CheckboxInput
                ref={ref}
                checked
                label="Share"
                onChange={change}
            />
        </form>,
    );
    const checkbox = screen.getByRole("checkbox");
    expect(ref).toHaveBeenCalledWith(checkbox);
    fireEvent.click(checkbox);
    container.querySelector("form")!.reset();
    await waitFor(() => expect(change.mock.calls).toEqual([[false], [true]]));
    unmount();
    expect(cleanup).toHaveBeenCalledTimes(1);
});
for (const [role, Input] of Object.entries({ radio: RadioInput, checkbox: CheckboxInput })) {
    test(role + " keeps its native submission rules when attributes include a type", () => {
        const { container } = render(
            <form>
                <Input
                    label="Choice"
                    type="text"
                    name="choice"
                    value="A"
                />
            </form>,
        );
        const form = container.querySelector("form")!;
        expect(new FormData(form).has("choice")).toBe(false);
        fireEvent.click(screen.getByRole(role));
        expect(new FormData(form).get("choice")).toBe("A");
    });
    test(role + " ignores blank names and uses its wrapping label", () => {
        render(
            <label>
                Featured
                <Input
                    label=" "
                    aria-label=" "
                />
            </label>,
        );
        expect(screen.getByRole(role, { name: "Featured" }).hasAttribute("aria-label")).toBe(false);
    });
}
for (const [name, Group] of Object.entries({ RadioGroup, CheckboxGroup })) {
    test(name + " falls back to its own label or legend when an override is blank", () => {
        const view = (label: string) => (
            <Group
                label={label}
                aria-label=" "
            >
                <legend>Choice</legend>
            </Group>
        );
        const { container, rerender } = render(view("Options"));
        const fieldset = container.querySelector("fieldset")!;
        expect(fieldset.getAttribute("aria-label")).toBe("Options");
        rerender(view(" "));
        expect(fieldset.hasAttribute("aria-label")).toBe(false);
    });
}
test("a blank fieldset name leaves its visible legend intact", () => {
    render(
        <Fieldset
            legend="Details"
            aria-label=" "
        >
            Fields
        </Fieldset>,
    );
    expect(screen.getByRole("group", { name: "Details" }).hasAttribute("aria-label")).toBe(false);
});
test("a label with a blank for attribute can still activate a wrapped checkbox", () => {
    render(
        <Label for="  ">
            Subscribe
            <input type="checkbox" />
        </Label>,
    );
    fireEvent.click(screen.getByText("Subscribe"));
    expect((screen.getByRole("checkbox", { name: "Subscribe" }) as HTMLInputElement).checked).toBe(
        true,
    );
});
test("a blank htmlFor leaves a supplied for target in place", () => {
    render(
        <>
            <Label
                for="code"
                htmlFor=" "
            >
                Code
            </Label>
            <input id="code" />
        </>,
    );
    expect(screen.getByRole("textbox", { name: "Code" }).id).toBe("code");
});
