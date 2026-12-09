// @vitest-environment jsdom
import { afterEach, describe, it, expect, vi } from "vitest";
import { render } from "../../test/render.js";
import { autoInit } from "./page-feedback.js";

afterEach(() => {
    document.body.innerHTML = "";
});

const params = {
    label: "Page feedback",
    yesLabel: "Yes",
    noLabel: "No",
    text: "Is this page useful?",
    yesResponseHtml: "<p>Thanks.</p>",
    noResponseHtml: "<p>What was wrong?</p>",
};

describe("pageFeedback", () => {
    it("renders a named section with yes and no buttons, the question showing", () => {
        const { document } = render("page-feedback", { ...params, classes: "extra" });
        const section = document.querySelector("section.page-feedback.extra");
        expect(section.getAttribute("aria-label")).toBe("Page feedback");
        expect(section.hasAttribute("data-answer")).toBe(false);
        expect(document.querySelector(".page-feedback-yes").textContent).toBe("Yes");
        expect(document.querySelector(".page-feedback-question").hasAttribute("hidden")).toBe(
            false,
        );
        expect(document.querySelector(".page-feedback-yes-response").hasAttribute("hidden")).toBe(
            true,
        );
    });

    it("renders an answer's response", () => {
        const { document } = render("page-feedback", { ...params, answer: "no" });
        expect(document.querySelector("section").getAttribute("data-answer")).toBe("no");
        expect(document.querySelector(".page-feedback-no-response").hasAttribute("hidden")).toBe(
            false,
        );
    });

    it("contains no <style> or <script> tags", () => {
        const { html } = render("page-feedback", params);
        expect(html).not.toContain("<style");
        expect(html).not.toContain("<script");
    });
});

describe("page-feedback.js", () => {
    it("an answer shows and focuses its response and fires answer", () => {
        document.body.innerHTML = render("page-feedback", params).html;
        autoInit();
        const answered = vi.fn();
        document.body.addEventListener("answer", (e) => answered(e.detail));
        document.querySelector(".page-feedback-no").click();
        expect(answered).toHaveBeenCalledWith("no");
        expect(document.activeElement).toBe(document.querySelector(".page-feedback-no-response"));
    });
});
