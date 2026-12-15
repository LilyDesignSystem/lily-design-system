import { render, screen } from "@testing-library/svelte";
import { describe, expect, test } from "vitest";

import Subject from "./Field.svelte";
import FieldTestHost from "./FieldTestHost.svelte";

function textSnippet(text: string) {
    return (($$anchor: Comment) => {
        const node = document.createTextNode(text);
        $$anchor.before(node);
    }) as any;
}

describe("Field", () => {
    test("renders label", () => {
        render(Subject, { props: { label: "Name", children: textSnippet("input") } });
        expect(screen.getByText("Name")).toBeTruthy();
    });

    test("renders description", () => {
        render(Subject, {
            props: { label: "Name", description: "Full name", children: textSnippet("input") },
        });
        expect(screen.getByText("Full name")).toBeTruthy();
    });

    // P86-T3: a field's error is static text named by aria-describedby, not an alert; the error summary announces.
    test("renders the error as static text, not an alert", () => {
        const { container } = render(Subject, {
            props: { label: "Name", error: "Required", children: textSnippet("x") },
        });
        expect(container.querySelector('[role="alert"]')).toBeNull();
        expect(container.querySelector("p[id$='-error']")?.textContent?.trim()).toBe("Required");
    });

    test("shows required indicator", () => {
        render(Subject, {
            props: { label: "Name", required: true, children: textSnippet("input") },
        });
        expect(screen.getByText("*")).toBeTruthy();
    });

    test("required indicator is aria-hidden", () => {
        render(Subject, {
            props: { label: "Name", required: true, children: textSnippet("input") },
        });
        expect(screen.getByText("*").closest("[aria-hidden]")).toBeTruthy();
    });

    test("passes through attributes", () => {
        render(Subject, { props: { label: "N", "data-testid": "f", children: textSnippet("C") } });
        expect(screen.getByTestId("f")).toBeTruthy();
    });
});

// P86-T3: children receive the id the label points at and the ids of what describes the control.
describe("Field passes ids to its control", () => {
    test("the label names the control, and describedBy lists the description and the error shown", async () => {
        const { getByLabelText, rerender } = render(FieldTestHost, {
            props: { description: "Work address" },
        });
        const input = getByLabelText("Email") as HTMLInputElement;
        const descId = input.id + "-desc";
        expect(input.getAttribute("aria-describedby")).toBe(descId);
        expect(input.hasAttribute("aria-invalid")).toBe(false);
        await rerender({ description: "Work address", error: "Enter an email address" });
        expect(input.getAttribute("aria-describedby")).toBe(`${descId} ${input.id}-error`);
        expect(input.getAttribute("aria-invalid")).toBe("true");
        expect(document.getElementById(input.id + "-error")?.textContent?.trim()).toBe(
            "Enter an email address",
        );
        await rerender({ description: undefined, error: undefined });
        expect(input.hasAttribute("aria-describedby")).toBe(false);
    });
});
