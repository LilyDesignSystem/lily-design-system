import { expect, test } from "vitest";
import { compositeAria, descriptionIds } from "./composite-aria";

test("an unnamed field forwards one name and ordered, unique descriptions to its control", () => {
    const { name, control, wrapper } = compositeAria(
        {
            "aria-label": "Amount",
            "aria-labelledby": "title",
            "aria-describedby": "help  error",
            "aria-invalid": "grammar",
            "aria-errormessage": "error",
        },
        { label: " ", labelledBy: "", describedBy: "hint\thelp" },
    );
    expect(name).toEqual({ "aria-label": "Amount", "aria-labelledby": "title" });
    expect(control).toEqual({
        ...name,
        "aria-describedby": "hint help error",
        "aria-invalid": "grammar",
        "aria-errormessage": "error",
    });
    expect({ ...control, ...wrapper }).toStrictEqual(
        Object.fromEntries(Object.keys(control).map((key) => [key, undefined])),
    );
    expect(descriptionIds(null, undefined, "  ")).toBeUndefined();
});

test("an explicit label, external input label or reference wins over the wrapper", () => {
    const props = { role: "group", "aria-label": "Group", "aria-invalid": false };
    for (const labels of [{ label: "Field" }, { inputId: "field" }, { labelledBy: "heading" }]) {
        const result = compositeAria(props, labels);
        expect(result.wrapper).toStrictEqual({});
        expect(result.name).toStrictEqual({
            "aria-label": labels.label,
            "aria-labelledby": labels.labelledBy,
        });
        expect(result.control["aria-invalid"]).toBe(false);
    }
    expect(compositeAria(props, { invalid: true }).control["aria-invalid"]).toBe(true);
    expect(compositeAria({}, {}).control["aria-invalid"]).toBeUndefined();
});
