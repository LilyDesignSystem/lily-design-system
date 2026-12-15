// Visible names from the Roadmaps integration (tasks.md P85-T6, findings 29 and 34): RadioInput, CheckboxInput, TextInput,
// Form and Table take their accessible name from a visible label, a heading or a caption, so a required label string no
// longer overrides visible (for example bilingual) text. An empty label renders no aria-label.
import { render, screen } from "@testing-library/svelte";
import { afterEach, describe, expect, test, vi } from "vitest";
import CheckboxInput from "./CheckboxInput/CheckboxInput.svelte";
import Form from "./Form/Form.svelte";
import RadioInput from "./RadioInput/RadioInput.svelte";
import Table from "./Table/Table.svelte";
import TextInput from "./TextInput/TextInput.svelte";

afterEach(() => {
    document.querySelectorAll("label[data-visible]").forEach((label) => label.remove());
    vi.restoreAllMocks();
});

function visibleLabel(forId: string, text: string): void {
    const label = document.createElement("label");
    label.htmlFor = forId;
    label.dataset.visible = "";
    label.textContent = text;
    document.body.append(label);
}

describe("visible names (P85-T6)", () => {
    // First: each warning prints once per module, so a later render would hide it.
    test("CheckboxInput named by its <label for> gives no missing-name warning", async () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        visibleLabel("consent", "Cytuno / Agree");
        render(CheckboxInput, { props: { id: "consent" } });
        await Promise.resolve();
        expect(warn.mock.calls.flat().join(" ")).not.toContain("no accessible name");
    });

    test("TextInput, RadioInput and CheckboxInput are named by an associated <label for>, with no aria-label", () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const cases: [any, string, string][] = [
            [TextInput, "textbox", "name"],
            [RadioInput, "radio", "choice"],
            [CheckboxInput, "checkbox", "agree"],
        ];
        for (const [Component, role, id] of cases) {
            visibleLabel(id, `Enw / Name ${id}`);
            render(Component, { props: { id } });
            const input = screen.getByRole(role, { name: `Enw / Name ${id}` });
            expect(input.hasAttribute("aria-label")).toBe(false);
        }
    });

    test("Form is named by aria-labelledby, with no aria-label", () => {
        const heading = document.createElement("h2");
        heading.id = "member-form";
        heading.textContent = "Golygu aelod / Edit member";
        document.body.append(heading);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        render(Form as any, { props: { "aria-labelledby": "member-form" } });
        const form = screen.getByRole("form", { name: "Golygu aelod / Edit member" });
        expect(form.hasAttribute("aria-label")).toBe(false);
        heading.remove();
    });

    test("Table without a label renders no aria-label, so its caption can name it", () => {
        const {
            container,
        } = // eslint-disable-next-line @typescript-eslint/no-explicit-any
            render(Table as any, { props: {} });
        expect(container.querySelector("table")!.hasAttribute("aria-label")).toBe(false);
    });
});
