import { render, screen } from "@solidjs/testing-library";
import { describe, expect, test } from "vitest";

import Subject from "./SelectWithExtras";

const options = () => (
    <>
        <option value="a">Option A</option>
        <option value="b">Option B</option>
    </>
);

describe("SelectWithExtras", () => {
    test("renders a select", () => {
        render(() => <Subject label="Choose">{options()}</Subject>);
        expect(screen.getByRole("combobox")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(() => <Subject label="Pick one">{options()}</Subject>);
        expect(screen.getByLabelText("Pick one")).toBeTruthy();
    });

    test("renders option children", () => {
        render(() => <Subject label="Choose">{options()}</Subject>);
        expect(screen.getByText("Option A")).toBeTruthy();
    });

    test("supports required", () => {
        render(() => (
            <Subject
                label="Choose"
                required
            >
                {options()}
            </Subject>
        ));
        expect((screen.getByRole("combobox") as HTMLSelectElement).required).toBe(true);
    });

    test("passes through attributes", () => {
        render(() => (
            <Subject
                label="C"
                data-testid="swe"
            >
                {options()}
            </Subject>
        ));
        expect(screen.getByTestId("swe")).toBeTruthy();
    });

    // name and form belong on the <select>; on the wrapper, a posted form left the choice out (tasks.md P96-T76).
    test("the select takes name and form, so a form submits the choice", () => {
        const { container } = render(() => (
            <form id="outer">
                <Subject
                    label="L"
                    name="unit"
                    form="outer"
                >
                    <option value="a">A</option>
                    <option
                        value="b"
                        selected
                    >
                        B
                    </option>
                </Subject>
            </form>
        ));
        const form = container.querySelector("form")!;
        const select = form.querySelector("select")!;
        expect(select.getAttribute("form")).toBe("outer");
        select.options[1]!.selected = true;
        expect(new FormData(form).getAll("unit")).toEqual(["b"]);
        expect(form.querySelector("div[name], div[form]")).toBeNull();
    });
});
