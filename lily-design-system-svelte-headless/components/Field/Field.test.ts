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
            props: { label: "Email", description: "Work address" },
        });
        const input = getByLabelText("Email") as HTMLInputElement;
        const descId = input.id + "-desc";
        expect(input.getAttribute("aria-describedby")).toBe(descId);
        expect(input.hasAttribute("aria-invalid")).toBe(false);
        await rerender({
            label: "Email",
            description: "Work address",
            error: "Enter an email address",
        });
        expect(input.getAttribute("aria-describedby")).toBe(`${descId} ${input.id}-error`);
        expect(input.getAttribute("aria-invalid")).toBe("true");
        expect(document.getElementById(input.id + "-error")?.textContent?.trim()).toBe(
            "Enter an email address",
        );
        await rerender({ label: "Email", description: undefined, error: undefined });
        expect(input.hasAttribute("aria-describedby")).toBe(false);
    });
});

// P86-T10: the Roadmaps checks for a bilingual form (2026-12-15).
describe("Field in a bilingual form", () => {
    const describedText = (input: HTMLElement) =>
        (input.getAttribute("aria-describedby") ?? "")
            .split(" ")
            .filter(Boolean)
            .map((id) => document.getElementById(id)?.textContent?.replace(/\s+/g, " ").trim());

    test("the label, hint and error with its prefix are what the control is named and described by", () => {
        const { getByLabelText } = render(FieldTestHost, {
            props: {
                label: "Short name",
                description: "Up to 20 characters",
                error: "Enter a short name",
                errorPrefix: "Error:",
            },
        });
        const input = getByLabelText("Short name");
        expect(describedText(input)).toEqual(["Up to 20 characters", "Error: Enter a short name"]);
        expect(document.querySelector(".field-error-prefix")?.textContent).toBe("Error:");
    });

    test("switching to Welsh updates the label, hint and error, and keeps the ids", async () => {
        const { getByLabelText, rerender } = render(FieldTestHost, {
            props: {
                label: "Short name",
                description: "Up to 20 characters",
                error: "Enter a short name",
                errorPrefix: "Error:",
            },
        });
        const id = getByLabelText("Short name").id;
        await rerender({
            label: "Enw byr",
            description: "Hyd at 20 nod",
            error: "Rhowch enw byr",
            errorPrefix: "Gwall:",
        });
        const input = getByLabelText("Enw byr");
        expect(input.id).toBe(id);
        expect(describedText(input)).toEqual(["Hyd at 20 nod", "Gwall: Rhowch enw byr"]);
    });

    test("correcting the error removes it, its reference and the invalid state", async () => {
        const { getByLabelText, rerender, container } = render(FieldTestHost, {
            props: { label: "Email", error: "Enter an email address", errorPrefix: "Error:" },
        });
        await rerender({ label: "Email", error: undefined, errorPrefix: "Error:" });
        const input = getByLabelText("Email");
        expect(input.hasAttribute("aria-describedby")).toBe(false);
        expect(input.hasAttribute("aria-invalid")).toBe(false);
        expect(container.querySelector(".field-error")).toBeNull();
        expect(container.querySelector(".field")?.hasAttribute("data-invalid")).toBe(false);
    });

    test("several invalid fields make no live regions: the error summary announces, once", () => {
        render(FieldTestHost, { props: { label: "Email", error: "One" } });
        render(FieldTestHost, { props: { label: "Email", error: "Two" } });
        expect(
            document.querySelectorAll('[role="alert"], [role="status"], [aria-live]').length,
        ).toBe(0);
    });

    test("repeated fields get unique ids, and each control points only at its own error", () => {
        render(FieldTestHost, { props: { label: "Email", error: "One" } });
        render(FieldTestHost, { props: { label: "Email", error: "Two" } });
        const ids = [...document.querySelectorAll("[id]")].map((el) => el.id);
        expect(new Set(ids).size).toBe(ids.length);
        const inputs = [...document.querySelectorAll("input")];
        expect(inputs.map((input) => describedText(input))).toEqual([["One"], ["Two"]]);
    });

    test("errorPosition before puts the error between the hint and the control", () => {
        const { container } = render(FieldTestHost, {
            props: { label: "Email", description: "Hint", error: "Wrong", errorPosition: "before" },
        });
        const order = [...container.querySelector(".field")!.children].map(
            (el) => el.className || el.tagName.toLowerCase(),
        );
        expect(order).toEqual(["field-label", "field-description", "field-error", "input"]);
    });

    test("the error sits after the control by default, and the root says it is invalid", () => {
        const { container } = render(FieldTestHost, {
            props: { label: "Email", description: "Hint", error: "Wrong" },
        });
        const order = [...container.querySelector(".field")!.children].map(
            (el) => el.className || el.tagName.toLowerCase(),
        );
        expect(order).toEqual(["field-label", "field-description", "input", "field-error"]);
        expect(container.querySelector(".field")?.hasAttribute("data-invalid")).toBe(true);
    });

    test("describedBy adds a counter or an outside hint after the description and the error", () => {
        const counter = document.body.appendChild(
            Object.assign(document.createElement("p"), {
                id: "name-count",
                textContent: "12 of 20",
            }),
        );
        const { getByLabelText } = render(FieldTestHost, {
            props: {
                label: "Email",
                description: "Hint",
                error: "Too long",
                describedBy: "name-count",
            },
        });
        expect(describedText(getByLabelText("Email"))).toEqual(["Hint", "Too long", "12 of 20"]);
        counter.remove();
    });

    test("the label has its own hook", () => {
        const { container } = render(FieldTestHost, { props: { label: "Email" } });
        expect(container.querySelector("label.field-label")?.textContent).toBe("Email");
    });
});
