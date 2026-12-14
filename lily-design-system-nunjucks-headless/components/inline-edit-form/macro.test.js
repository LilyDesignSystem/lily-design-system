import { describe, it, expect } from "vitest";
import { render } from "../../test/render.js";
import { autoInit } from "../widget-init.js";
import { on } from "../../test/keys.js";

describe("inline-edit-form", () => {
    it("renders a <form> with the base class", () => {
        const { document } = render("inline-edit-form", { label: "Edit name" });
        const el = document.querySelector("form.inline-edit-form");
        expect(el).toBeTruthy();
        expect(el.getAttribute("aria-label")).toBe("Edit name");
        expect(el.getAttribute("method")).toBe("post");
    });

    it("contains no <style> or <script> tags", () => {
        const { html } = render("inline-edit-form", {});
        expect(html).not.toContain("<style");
        expect(html).not.toContain("<script");
    });
});

describe("inline-edit-form keys", () => {
    it("Escape cancels and leaves edit mode", () => {
        const { document } = render(
            "inline-edit-form",
            { label: "Edit", editing: true },
            "<input>",
        );
        autoInit(document);
        const form = document.querySelector("form");
        let cancelled = 0;
        form.addEventListener("cancel", () => cancelled++);
        on(document.querySelector("input")).press("Escape");
        expect(cancelled).toBe(1);
        expect(form.getAttribute("data-editing")).toBe("false");
        expect(form.hidden).toBe(true);
    });

    it("editing: false renders it hidden", () => {
        const { document } = render("inline-edit-form", { label: "Edit", editing: false });
        expect(document.querySelector("form").hidden).toBe(true);
    });

    // P84-T4: an Escape a nested widget already handled is not a cancel.
    it("an Escape a nested widget handled does not cancel", () => {
        const { document } = render(
            "inline-edit-form",
            { label: "Edit", editing: true },
            "<input>",
        );
        autoInit(document);
        const form = document.querySelector("form");
        let cancelled = 0;
        form.addEventListener("cancel", () => cancelled++);
        document
            .querySelector("input")
            .addEventListener("keydown", (event) => event.preventDefault());
        on(document.querySelector("input")).press("Escape");
        expect(cancelled).toBe(0);
        expect(form.hidden).toBe(false);
    });

    it("the deprecated editable-form macro renders an inline-edit-form", () => {
        const { document } = render("editable-form", { label: "Edit", editing: true }, "<input>");
        expect(document.querySelector("form.inline-edit-form")).toBeTruthy();
    });
});
