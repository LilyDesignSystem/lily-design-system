import { describe, it, expect } from "vitest";
import { render } from "../../test/render.js";

describe("badge", () => {
    it("renders a <span> with the base class", () => {
        const { document } = render("badge", { text: "New" });
        const el = document.querySelector("span");
        expect(el).toBeTruthy();
        expect(el.classList.contains("badge")).toBe(true);
        expect(el.textContent.trim()).toBe("New");
    });

    it("escapes params.text", () => {
        const { document } = render("badge", { text: "A & B" });
        expect(document.querySelector("span").textContent.trim()).toBe("A & B");
    });

    it("renders params.html raw", () => {
        const { document } = render("badge", { html: "<em>New</em>" });
        expect(document.querySelector("span em")).toBeTruthy();
    });

    it("appends params.classes", () => {
        const { document } = render("badge", { text: "x", classes: "extra" });
        expect(document.querySelector("span.badge.extra")).toBeTruthy();
    });

    it("sets aria-label from params.label", () => {
        const { document } = render("badge", { text: "5", label: "5 new items" });
        expect(document.querySelector("span").getAttribute("aria-label")).toBe("5 new items");
    });

    it("omits aria-label when no label is given", () => {
        const { document } = render("badge", { text: "x" });
        expect(document.querySelector("span").hasAttribute("aria-label")).toBe(false);
    });

    it("renders params.attributes as HTML attributes", () => {
        const { document } = render("badge", {
            text: "x",
            attributes: { "data-count": "5" },
        });
        expect(document.querySelector("span").getAttribute("data-count")).toBe("5");
    });

    it("renders caller block content", () => {
        const { document } = render("badge", {}, "<em>Call</em>");
        expect(document.querySelector("span em").textContent).toBe("Call");
    });

    it("a reference alone names a static badge and a blank reference leaves plain text", () => {
        for (const reference of ["count context", " \u3000"]) {
            const { document } = render("badge", {
                text: "3",
                attributes: { "aria-labelledby": reference, "data-count": "3" },
            });
            const badge = document.querySelector(".badge");
            expect(badge.getAttribute("role")).toBe(reference.trim() ? "img" : null);
            expect(badge.getAttribute("aria-labelledby")).toBe(reference.trim() ? reference : null);
            expect(badge.getAttribute("data-count")).toBe("3");
        }
    });

    it("emits one escaped label with forwarded names taking precedence over the fallback", () => {
        for (const label of ['  未読 "3" & <4  ', "\t\u00a0"]) {
            const { document, html } = render("badge", {
                text: "3",
                label: "Unread",
                live: true,
                attributes: { "aria-label": label },
            });
            const badge = document.querySelector(".badge");
            expect(html.match(/aria-label=/g)).toHaveLength(1);
            expect(badge.getAttribute("aria-label")).toBe(label.trim() ? label : "Unread");
            expect(badge.getAttribute("role")).toBe("status");
        }
    });

    it("contains no <style> or <script> tags", () => {
        const { html } = render("badge", { text: "x" });
        expect(html).not.toContain("<style");
        expect(html).not.toContain("<script");
        expect(html).not.toContain("style=");
    });

    // A live region only when asked (tasks.md P85-T5).
    it("has no role by default, role=img with a label, role=status when live", () => {
        const role = (params) =>
            render("badge", params, "x").document.querySelector(".badge").getAttribute("role");
        expect(role({})).toBeNull();
        expect(role({ label: "Story" })).toBe("img");
        expect(role({ live: true })).toBe("status");
        expect(role({ live: true, label: "Story" })).toBe("status");
    });
});

it.each([false, true])("a blank label does not mask a badge with live %s", (live) => {
    const { document } = render("badge", { text: "3", label: " \u00a0", live });
    const badge = document.querySelector(".badge");
    expect(badge.getAttribute("role")).toBe(live ? "status" : null);
    expect(badge.hasAttribute("aria-label")).toBe(false);
    expect(badge.textContent.trim()).toBe("3");
});
