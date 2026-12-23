import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import Select from "./Select";
import MultiSelect from "./MultiSelect";
import ThemeSelect from "./ThemeSelect";

for (const Component of [Select, MultiSelect, ThemeSelect]) {
    test(`${Component.name} preserves its label under a blank forwarded name`, () => {
        const view = (name: string) => (
            <Component
                label="Choice"
                aria-label={name}
            >
                <option>Default</option>
            </Component>
        );
        const { rerender } = render(view("  "));
        const control = screen.getByLabelText("Choice");
        expect(control.tagName).toBe("SELECT");
        rerender(view("Alternative"));
        expect(screen.getByLabelText("Alternative")).toBe(control);
    });
}
test("theme selection stays single-valued when a form builder forwards multiple", () => {
    const { container } = render(
        <form>
            <ThemeSelect
                label="Theme"
                name="theme"
                multiple
            >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
            </ThemeSelect>
        </form>,
    );
    expect(container.querySelector("select")!.multiple).toBe(false);
    expect(new FormData(container.querySelector("form")!).getAll("theme")).toEqual(["light"]);
});
