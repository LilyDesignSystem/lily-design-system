// Visible names for the composites with several controls (tasks.md P85-T24): the group is named by the consumer's
// aria-labelledby (a visible heading or legend elsewhere), so `label` is optional and an empty label renders no
// aria-label that would override it. A group with no name at all is still warned about.
import { render } from "@testing-library/svelte";
import type { Component } from "svelte";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { resetDevWarnings } from "./dev-warning";

const NAMES = [
    "AddressInput",
    "CalendarRangePicker",
    "DateRange",
    "DateTimeNowInput",
    "PinInputDiv",
    "QuantityInputDiv",
    "TagInputDiv",
    "TextInputWithSearch",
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
const warned = () => warn.mock.calls.flat().join(" ").includes("has no accessible name");

describe.each(NAMES)("%s", (name) => {
    test("aria-labelledby names the group: no label, no aria-label, no warning", async () => {
        const { container } = render(await load(name), { props: { "aria-labelledby": "heading" } });
        const group = container.querySelector('[aria-labelledby="heading"]')!;
        expect(group).not.toBeNull();
        expect(group.hasAttribute("aria-label")).toBe(false);
        expect(warned()).toBe(false);
    });

    test("an empty label renders no aria-label", async () => {
        const { container } = render(await load(name), {
            props: { label: "", "aria-labelledby": "heading" },
        });
        // The group only: a part may have its own name (a PIN digit's).
        expect(
            container.querySelector('[aria-labelledby="heading"]')!.hasAttribute("aria-label"),
        ).toBe(false);
    });

    test("a label still names it", async () => {
        const { container } = render(await load(name), { props: { label: "Ward" } });
        expect(container.firstElementChild?.getAttribute("aria-label")).toBe("Ward");
    });

    test("with no name at all it still warns", async () => {
        render(await load(name), { props: {} });
        expect(warned()).toBe(name !== "CalendarRangePicker");
    });
});

test("TagInputDiv: inputAttributes and a <label for> name its text field", async () => {
    const page = document.createElement("div");
    page.innerHTML = '<label for="tag-field">Add a tag</label>';
    document.body.append(page);
    render(await load("TagInputDiv"), {
        target: page,
        props: { "aria-labelledby": "heading", inputAttributes: { id: "tag-field" } },
    });
    const field = page.querySelector<HTMLInputElement>(".tag-input-div-field")!;
    expect(field.hasAttribute("aria-label")).toBe(false);
    expect(field.labels?.[0]?.textContent).toBe("Add a tag");
});
