import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import Select from "./Select";
import Option from "./Option";
import MultiSelect from "./MultiSelect";
import SelectWithExtras from "./SelectWithExtras";
import MultiSelectWithExtras from "./MultiSelectWithExtras";
import ThemeSelect from "./ThemeSelect";
import ThemeSelectOption from "./ThemeSelectOption";

const choices = (
    <>
        <Option value="a">First</Option>
        <Option value="b">Second</Option>
    </>
);
for (const [name, Subject] of Object.entries({ Select, SelectWithExtras, ThemeSelect })) {
    test(
        name + " submits a native default to an external form and restores it after editing",
        () => {
            const fields =
                name === "ThemeSelect" ? (
                    <>
                        <ThemeSelectOption value="a">Light</ThemeSelectOption>
                        <ThemeSelectOption value="b">Dark</ThemeSelectOption>
                    </>
                ) : (
                    choices
                );
            const view = (label: string) => (
                <>
                    <form
                        id="owner"
                        aria-label="Settings"
                    />
                    <Subject
                        label={label}
                        defaultValue="b"
                        name="choice"
                        form="owner"
                    >
                        {fields}
                    </Subject>
                </>
            );
            const { rerender } = render(view("Choice"));
            const form = screen.getByRole("form") as HTMLFormElement;
            const select = screen.getByRole("combobox") as HTMLSelectElement;
            expect(select.form).toBe(form);
            const read = () => new FormData(form).get("choice");
            expect(read()).toBe("b");
            fireEvent.change(select, { target: { value: "a" } });
            rerender(view("Updated"));
            expect(read()).toBe("a");
            form.reset();
            expect(read()).toBe("b");
        },
    );
}
test("a single select ignores forwarded multiple and preserves a scalar value", () => {
    render(
        <Select
            label="One"
            multiple
            defaultValue="b"
        >
            {choices}
        </Select>,
    );
    const select = screen.getByRole("combobox") as HTMLSelectElement;
    expect(select.multiple).toBe(false);
    expect(select.value).toBe("b");
});
test("a multiple select keeps all selections despite a conflicting forwarded flag", () => {
    render(
        <form>
            <MultiSelect
                label="Both"
                name="choice"
                multiple={false}
                value={["a", "b"]}
            >
                {choices}
            </MultiSelect>
        </form>,
    );
    const field = screen.getByRole("listbox") as HTMLSelectElement;
    expect(new FormData(field.form!).getAll("choice")).toEqual(["a", "b"]);
});
test("an external form submits and resets the multiple select inside its wrapper", async () => {
    const onChange = vi.fn();
    render(
        <>
            <form
                id="filter"
                aria-label="Filter"
            />
            <MultiSelectWithExtras
                name="choice"
                form="filter"
                value={["a", "b"]}
                label="Choices"
                onChange={onChange}
            >
                {choices}
            </MultiSelectWithExtras>
        </>,
    );
    const field = screen.getByRole("listbox") as HTMLSelectElement;
    const form = screen.getByRole("form") as HTMLFormElement;
    expect(field.form).toBe(form);
    const read = () => new FormData(form).getAll("choice");
    expect(read()).toEqual(["a", "b"]);
    field.options[1].selected = false;
    fireEvent.change(field);
    expect(read()).toEqual(["a"]);
    form.reset();
    await waitFor(() => expect(read()).toEqual(["a", "b"]));
    expect(onChange).toHaveBeenLastCalledWith(["a", "b"]);
});
