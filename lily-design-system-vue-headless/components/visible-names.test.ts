// Visible names from the Roadmaps integration (tasks.md P85-T6, findings 29 and 34): an empty label renders no aria-label,
// so a <label for>, a heading (aria-labelledby) or a caption names the element, and a checkbox named by its <label for>
// gives no missing-name warning.
import { render } from "@testing-library/vue";
import { afterEach, describe, expect, test, vi } from "vitest";
import CheckboxInput from "./CheckboxInput.vue";
import Form from "./Form.vue";
import RadioInput from "./RadioInput.vue";
import Table from "./Table.vue";
import TextInput from "./TextInput.vue";

afterEach(() => {
    document.querySelectorAll("label[data-visible]").forEach((label) => label.remove());
    vi.restoreAllMocks();
});

describe("visible names (P85-T6)", () => {
    // First: each warning prints once per module, so a later render would hide it.
    test("CheckboxInput named by its <label for> gives no missing-name warning", () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        const label = document.createElement("label");
        label.htmlFor = "consent";
        label.dataset.visible = "";
        label.textContent = "Cytuno / Agree";
        document.body.append(label);
        render(CheckboxInput, { props: { id: "consent" }, attachTo: document.body });
        expect(warn.mock.calls.flat().join(" ")).not.toContain("no accessible name");
        expect(document.getElementById("consent")!.hasAttribute("aria-label")).toBe(false);
    });

    for (const [name, Component] of [
        ["TextInput", TextInput],
        ["RadioInput", RadioInput],
        ["CheckboxInput", CheckboxInput],
        ["Form", Form],
        ["Table", Table],
    ] as const) {
        test(`${name}: an empty label renders no aria-label`, () => {
            const { container } = render(Component as never, { props: { label: "" } });
            expect(container.querySelectorAll("[aria-label]")).toHaveLength(0);
        });
    }
});
