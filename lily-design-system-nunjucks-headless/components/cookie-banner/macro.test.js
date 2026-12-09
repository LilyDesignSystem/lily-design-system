// @vitest-environment jsdom
import { afterEach, describe, it, expect, vi } from "vitest";
import { render } from "../../test/render.js";
import { autoInit } from "./cookie-banner.js";

afterEach(() => {
    document.body.innerHTML = "";
});

const params = {
    label: "Cookies on Example",
    acceptLabel: "Accept additional cookies",
    rejectLabel: "Reject additional cookies",
    html: "<p>May we?</p>",
    acceptedHtml: "<p>You accepted.</p>",
    rejectedHtml: "<p>You rejected.</p>",
};

describe("cookieBanner", () => {
    it("renders a named section with two buttons, the question showing", () => {
        const { document } = render("cookie-banner", { ...params, classes: "extra" });
        const section = document.querySelector("section.cookie-banner.extra");
        expect(section.getAttribute("aria-label")).toBe("Cookies on Example");
        expect(section.hasAttribute("data-decision")).toBe(false);
        expect(document.querySelector(".cookie-banner-accept").textContent).toBe(
            "Accept additional cookies",
        );
        expect(document.querySelector(".cookie-banner-reject").textContent).toBe(
            "Reject additional cookies",
        );
        expect(document.querySelector(".cookie-banner-question").hasAttribute("hidden")).toBe(
            false,
        );
        expect(document.querySelector(".cookie-banner-accepted").hasAttribute("hidden")).toBe(true);
        expect(document.querySelector(".cookie-banner-hide")).toBeNull();
    });

    it("renders a decision's confirmation and a hide button", () => {
        const { document } = render("cookie-banner", {
            ...params,
            decision: "accepted",
            hideLabel: "Hide",
        });
        expect(document.querySelector("section").getAttribute("data-decision")).toBe("accepted");
        expect(document.querySelector(".cookie-banner-question").hasAttribute("hidden")).toBe(true);
        expect(document.querySelector(".cookie-banner-accepted").hasAttribute("hidden")).toBe(
            false,
        );
        expect(document.querySelector(".cookie-banner-hide").hasAttribute("hidden")).toBe(false);
    });

    it("contains no <style> or <script> tags", () => {
        const { html } = render("cookie-banner", params);
        expect(html).not.toContain("<style");
        expect(html).not.toContain("<script");
    });
});

describe("cookie-banner.js", () => {
    it("a choice shows and focuses its confirmation and fires decision", () => {
        document.body.innerHTML = render("cookie-banner", { ...params, hideLabel: "Hide" }).html;
        autoInit();
        const decided = vi.fn();
        document.body.addEventListener("decision", (e) => decided(e.detail));
        document.querySelector(".cookie-banner-reject").click();
        expect(decided).toHaveBeenCalledWith("rejected");
        expect(document.activeElement).toBe(document.querySelector(".cookie-banner-rejected"));
        document.querySelector(".cookie-banner-hide").click();
        expect(document.querySelector("section").hidden).toBe(true);
    });
});
