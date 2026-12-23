// Visible names for the composite inputs (tasks.md P85-T24): `inputId` puts an id on the inner control, so a
// `<label for>` (Field's `inputId`) names it; `label` is then optional, and an empty label renders no aria-label that would
// override the visible text. `labelledBy` puts aria-labelledby on the inner control for a label that is not a <label>
// (a heading, a legend); forwarded names can supply a fallback. Without any of them, the component still
// warns where it warned before.
import { render } from "@testing-library/svelte";
import type { Component } from "svelte";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { resetDevWarnings } from "./dev-warning";

const options = [
    { value: "a", label: "Alpha" },
    { value: "b", label: "Beta" },
];
// Each component, the selector of its inner control, and the props it needs to draw it.
const CASES: [name: string, control: string, props: Record<string, unknown>][] = [
    ["Autosuggest", "input", {}],
    ["Combobox", "input", {}],
    ["Cascader", "button", {}],
    ["InputWithMask", "input", {}],
    ["MentionsInput", "input", {}],
    ["TextAreaInputWithCharacterCounter", "textarea", {}],
    ["SelectWithExtras", "select", { options }],
    ["MultiSelectWithExtras", "select", { options }],
    ["TreeSelect", "button", {}],
    ["PasswordInputOrTextInputDiv", "input", {}],
    ["Editable", "input", { editing: true }],
];

const modules = import.meta.glob<{ default: Component<Record<string, unknown>> }>("./*/*.svelte");
const load = async (name: string) => (await modules[`./${name}/${name}.svelte`]()).default;

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
    resetDevWarnings();
    warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
    warn.mockRestore();
    document.body.innerHTML = "";
});

describe.each(CASES)("%s", (name, control, props) => {
    test("inputId and a <label for> name the inner control: no label, no aria-label, no warning", async () => {
        const page = document.createElement("div");
        page.innerHTML = '<label for="the-field">Ward</label>';
        document.body.append(page);
        render(await load(name), { target: page, props: { ...props, inputId: "the-field" } });
        const element = page.querySelector<HTMLElement & { labels: NodeListOf<HTMLLabelElement> }>(
            control,
        )!;
        expect(element.id).toBe("the-field");
        expect(element.hasAttribute("aria-label")).toBe(false);
        expect(element.labels?.[0]?.textContent).toBe("Ward");
        expect(warn.mock.calls.flat().join(" ")).not.toContain("has no accessible name");
    });

    test("labelledBy names the inner control, not the wrapper, with no label and no warning", async () => {
        const page = document.createElement("div");
        page.innerHTML = '<h2 id="ward-heading">Ward</h2>';
        document.body.append(page);
        render(await load(name), { target: page, props: { ...props, labelledBy: "ward-heading" } });
        const element = page.querySelector<HTMLElement>(control)!;
        expect(element.getAttribute("aria-labelledby")).toBe("ward-heading");
        expect(element.hasAttribute("aria-label")).toBe(false);
        const root = page.querySelector("h2")!.nextElementSibling!;
        if (root !== element) expect(root.hasAttribute("aria-labelledby")).toBe(false);
        expect(warn.mock.calls.flat().join(" ")).not.toContain("has no accessible name");
    });

    test("an empty label renders no aria-label", async () => {
        const { container } = render(await load(name), {
            props: { ...props, label: "", inputId: "x" },
        });
        expect(container.querySelector(control)!.hasAttribute("aria-label")).toBe(false);
    });

    test("a label is still its name", async () => {
        const { container } = render(await load(name), { props: { ...props, label: "Ward" } });
        expect(container.querySelector(control)!.getAttribute("aria-label")).toBe("Ward");
    });

    test("field descriptions and errors reach the focusable control exactly once", async () => {
        const { container, rerender } = render(await load(name), {
            props: {
                ...props,
                label: "Ward",
                "aria-describedby": "hint   hint warning",
                "aria-invalid": "true",
                "aria-errormessage": "error",
            },
        });
        const field = container.querySelector(control)!;
        const wrapper = container.firstElementChild!;
        const ids = field.getAttribute("aria-describedby")?.split(/\s+/);
        expect(ids?.slice(-2)).toEqual(["hint", "warning"]);
        expect(ids?.filter((id) => id === "hint")).toHaveLength(1);
        expect(field.getAttribute("aria-invalid")).toBe("true");
        expect(field.getAttribute("aria-errormessage")).toBe("error");
        for (const attr of ["aria-describedby", "aria-invalid", "aria-errormessage"])
            expect(wrapper.hasAttribute(attr)).toBe(false);
        await rerender({
            "aria-describedby": "hint",
            "aria-invalid": undefined,
            "aria-errormessage": undefined,
        });
        expect(field.hasAttribute("aria-invalid")).toBe(false);
        expect(field.hasAttribute("aria-errormessage")).toBe(false);
        expect(field.getAttribute("aria-describedby")?.split(/\s+/)).not.toContain("warning");
    });

    test("a forwarded name reaches the inner field when component naming props are blank", async () => {
        const { container, rerender } = render(await load(name), {
            props: { ...props, label: "   ", labelledBy: " ", "aria-label": "Ward" },
        });
        const field = container.querySelector(control)!;
        expect(field.getAttribute("aria-label")).toBe("Ward");
        expect(field.hasAttribute("aria-labelledby")).toBe(false);
        await rerender({ labelledBy: "ward-heading" });
        expect(field.hasAttribute("aria-label")).toBe(false);
        expect(field.getAttribute("aria-labelledby")).toBe("ward-heading");
    });
});
