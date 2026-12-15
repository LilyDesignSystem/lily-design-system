import { describe, it, expect } from "vitest";
import { render } from "../../test/render.js";

describe("alert", () => {
    it("renders a <div> with the base class", () => {
        const { document } = render("alert", { text: "Saved" });
        const el = document.querySelector("div");
        expect(el).toBeTruthy();
        expect(el.classList.contains("alert")).toBe(true);
    });

    it("defaults role to 'alert'", () => {
        const { document } = render("alert", { text: "x" });
        expect(document.querySelector("div").getAttribute("role")).toBe("alert");
    });

    it("respects a custom role", () => {
        const { document } = render("alert", { text: "x", role: "status" });
        expect(document.querySelector("div").getAttribute("role")).toBe("status");
    });

    it("escapes params.text", () => {
        const { document } = render("alert", { text: "Saved & closed" });
        expect(document.querySelector("div").textContent.trim()).toBe("Saved & closed");
    });

    it("renders params.html raw", () => {
        const { document } = render("alert", { html: "<strong>Error</strong>" });
        expect(document.querySelector("div strong")).toBeTruthy();
    });

    it("appends params.classes", () => {
        const { document } = render("alert", { text: "x", classes: "alert-success" });
        expect(document.querySelector("div.alert.alert-success")).toBeTruthy();
    });

    it("sets aria-label from params.label", () => {
        const { document } = render("alert", { text: "x", label: "Success" });
        expect(document.querySelector("div").getAttribute("aria-label")).toBe("Success");
    });

    it("renders params.attributes", () => {
        const { document } = render("alert", {
            text: "x",
            attributes: { "data-dismissable": "true" },
        });
        expect(document.querySelector("div").getAttribute("data-dismissable")).toBe("true");
    });

    it("renders caller block content", () => {
        const { document } = render("alert", {}, "<em>Call</em>");
        expect(document.querySelector("div em").textContent).toBe("Call");
    });

    it("contains no <style> or <script> tags", () => {
        const { html } = render("alert", { text: "x" });
        expect(html).not.toContain("<style");
        expect(html).not.toContain("<script");
        expect(html).not.toContain("style=");
    });

    // tasks.md P85-T7: a real heading on request, and actions after the message.
    it("renders headingLevel as a heading with the alert-heading class", () => {
        const { document } = render("alert", {
            heading: "Could not load",
            headingLevel: 2,
            text: "Try again.",
        });
        expect(document.querySelector("h2.alert-heading").textContent).toBe("Could not load");
        expect(document.querySelector("strong")).toBeNull();
    });

    it("keeps <p><strong> without a valid headingLevel", () => {
        const { document } = render("alert", {
            heading: "Saved",
            headingLevel: "1><script>",
            text: "Done.",
        });
        expect(document.querySelector("p > strong").textContent).toBe("Saved");
        expect(document.querySelector("script, h1")).toBeNull();
    });

    it("renders actionsHtml after the message in alert-actions", () => {
        const { document } = render("alert", {
            text: "Refresh.",
            actionsHtml: '<button type="button">Retry</button>',
        });
        const last = document.querySelector(".alert").lastElementChild;
        expect(last.className).toBe("alert-actions");
        expect(last.querySelector("button").textContent).toBe("Retry");
    });
});
