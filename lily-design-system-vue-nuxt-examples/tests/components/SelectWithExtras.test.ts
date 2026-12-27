import { render, screen } from "@testing-library/vue";
import { describe, expect, test } from "vitest";

import Subject from "../../components/SelectWithExtras.vue";

describe("SelectWithExtras", () => {
    test("renders a select", () => {
        render(Subject, {
            props: { label: "Choose" },
            slots: { default: "<option>Option A</option>" },
        });
        expect(screen.getByRole("combobox")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(Subject, {
            props: { label: "Pick one" },
            slots: { default: "<option>Option A</option>" },
        });
        expect(screen.getByLabelText("Pick one")).toBeTruthy();
    });

    test("renders option children", () => {
        render(Subject, {
            props: { label: "Choose" },
            slots: { default: "<option>Option A</option>" },
        });
        expect(screen.getByText("Option A")).toBeTruthy();
    });

    test("supports required", () => {
        render(Subject, {
            props: { label: "Choose", required: true },
            slots: { default: "<option>Option A</option>" },
        });
        expect((screen.getByRole("combobox") as HTMLSelectElement).required).toBe(true);
    });

    test("passes through attributes", () => {
        render(Subject, {
            props: { label: "C", "data-testid": "swe" },
            slots: { default: "<option>Option A</option>" },
        });
        expect(screen.getByTestId("swe")).toBeTruthy();
    });

    // name and form belong on the <select>; on the wrapper, a posted form left the choice out (tasks.md P96-T76).
    test("the select takes name and form, so a form submits the choice", () => {
        const form = document.createElement("form");
        form.id = "outer";
        document.body.append(form);
        render(Subject, {
            container: form.appendChild(document.createElement("div")),
            props: { label: "L", name: "unit", form: "outer", modelValue: "b" },
            slots: { default: '<option value="a">A</option><option value="b">B</option>' },
        });
        const select = form.querySelector("select")!;
        expect(select.getAttribute("form")).toBe("outer");
        expect(new FormData(form).getAll("unit")).toEqual(["b"]);
        expect(form.querySelector("div[name], div[form]")).toBeNull();
        form.remove();
    });
});
