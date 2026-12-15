// Visible names from the Roadmaps integration (tasks.md P85-T6, findings 29 and 34): an empty label renders no aria-label,
// so a <label for>, a heading (aria-labelledby) or a caption names the element, and a checkbox named by its <label for>
// gives no missing-name warning.
import { render } from "@solidjs/testing-library";
import { afterEach, describe, expect, test, vi } from "vitest";
import CheckboxInput from "./CheckboxInput";
import Form from "./Form";
import RadioInput from "./RadioInput";
import Table from "./Table";
import TextInput from "./TextInput";

afterEach(() => {
    document.querySelectorAll("label[data-visible]").forEach((label) => label.remove());
    vi.restoreAllMocks();
});

describe("visible names (P85-T6)", () => {
    // First: each warning prints once per module, so a later render would hide it.
    test("CheckboxInput named by its <label for> gives no missing-name warning", async () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        const label = document.createElement("label");
        label.htmlFor = "consent";
        label.dataset.visible = "";
        label.textContent = "Cytuno / Agree";
        document.body.append(label);
        render(() => <CheckboxInput id="consent" />);
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(warn.mock.calls.flat().join(" ")).not.toContain("no accessible name");
        expect(document.getElementById("consent")!.hasAttribute("aria-label")).toBe(false);
    });

    test("an empty label renders no aria-label", () => {
        const { container } = render(() => (
            <>
                <TextInput label="" />
                <RadioInput label="" />
                <CheckboxInput label="" />
                <Form label="">{undefined}</Form>
                <Table label="">{undefined}</Table>
            </>
        ));
        expect(container.querySelectorAll("[aria-label]")).toHaveLength(0);
        expect(container.querySelectorAll("input, form, table")).toHaveLength(5);
    });
});
