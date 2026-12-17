import { describe, it, expect } from "vitest";
import { render } from "../../test/render.js";

describe("check-list-item", () => {
    it("renders an <li> with the base class and a checkbox input", () => {
        const { document } = render("check-list-item", {
            id: "task-1",
            label: "Task 1",
        });
        const li = document.querySelector("li.check-list-item");
        expect(li).toBeTruthy();
        const input = li.querySelector("input[type='checkbox'].check-list-item-input");
        expect(input).toBeTruthy();
        expect(input.getAttribute("id")).toBe("task-1-input");
    });

    it("associates the label with the input via for", () => {
        const { document } = render("check-list-item", {
            id: "task-1",
            label: "Task 1",
        });
        const label = document.querySelector("label.check-list-item-label");
        expect(label.getAttribute("for")).toBe("task-1-input");
    });

    it("respects custom inputId", () => {
        const { document } = render("check-list-item", {
            inputId: "custom",
            label: "x",
        });
        const input = document.querySelector("input");
        const label = document.querySelector("label");
        expect(input.getAttribute("id")).toBe("custom");
        expect(label.getAttribute("for")).toBe("custom");
    });

    it("sets checked when provided", () => {
        const { document } = render("check-list-item", {
            id: "x",
            label: "x",
            checked: true,
        });
        expect(document.querySelector("input").hasAttribute("checked")).toBe(true);
    });

    it("supports disabled", () => {
        const { document } = render("check-list-item", {
            id: "x",
            label: "x",
            disabled: true,
        });
        expect(document.querySelector("input").hasAttribute("disabled")).toBe(true);
    });

    it("sets name and value when provided", () => {
        const { document } = render("check-list-item", {
            id: "x",
            label: "x",
            name: "tasks[]",
            value: "task-1",
        });
        const input = document.querySelector("input");
        expect(input.getAttribute("name")).toBe("tasks[]");
        expect(input.getAttribute("value")).toBe("task-1");
    });

    it("renders labelHtml raw", () => {
        const { document } = render("check-list-item", {
            id: "x",
            labelHtml: "<strong>Important</strong>",
        });
        expect(document.querySelector("label strong").textContent).toBe("Important");
    });

    it("contains no <style> or <script> tags", () => {
        const { html } = render("check-list-item", { id: "x", label: "x" });
        expect(html).not.toContain("<style");
        expect(html).not.toContain("<script");
    });

    // P96-T43: the Svelte CheckListItem's description (P96-T30), linked with aria-describedby.
    it("links a description outside the label to the checkbox", () => {
        const { document } = render("check-list-item", {
            id: "x",
            label: "Eye care",
            description: "Owned by the eye team",
        });
        const description = document.querySelector(".check-list-item-description");
        expect(description.textContent).toBe("Owned by the eye team");
        expect(description.closest("label")).toBeNull();
        expect(description.id).toBe("x-input-description");
        expect(document.querySelector("input").getAttribute("aria-describedby")).toBe(
            description.id,
        );
    });

    it("escapes description and renders descriptionHtml raw", () => {
        const escaped = render("check-list-item", {
            id: "x",
            label: "x",
            description: "<b>No</b>",
        });
        expect(escaped.document.querySelector(".check-list-item-description b")).toBeNull();
        const raw = render("check-list-item", {
            id: "x",
            label: "x",
            descriptionHtml: "<b>Yes</b>",
            descriptionId: "own",
        });
        expect(raw.document.querySelector(".check-list-item-description b").textContent).toBe(
            "Yes",
        );
        expect(raw.document.querySelector("input").getAttribute("aria-describedby")).toBe("own");
    });

    it("has no description element or aria-describedby without a description", () => {
        const { document } = render("check-list-item", { id: "x", label: "x" });
        expect(document.querySelector(".check-list-item-description")).toBeNull();
        expect(document.querySelector("input").hasAttribute("aria-describedby")).toBe(false);
    });

    it("a ticked item is sent with a form", () => {
        const { document } = render("check-list-item", {
            id: "x",
            label: "x",
            name: "roadmap",
            value: "rm-107",
            checked: true,
        });
        const form = document.createElement("form");
        form.append(document.querySelector("li"));
        expect(new document.defaultView.FormData(form).getAll("roadmap")).toEqual(["rm-107"]);
    });
});
