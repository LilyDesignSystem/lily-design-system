import { describe, it, expect } from "vitest";
import { render } from "../../test/render.js";
import { autoInit } from "../widget-init.js";

describe("button", () => {
    it("renders a <button> with the base class", () => {
        const { document } = render("button", { text: "Save" });
        const el = document.querySelector("button");
        expect(el).toBeTruthy();
        expect(el.classList.contains("button")).toBe(true);
    });

    it("escapes params.text into the button content", () => {
        const { document } = render("button", { text: "Save & continue" });
        const el = document.querySelector("button");
        expect(el.textContent.trim()).toBe("Save & continue");
    });

    it("renders params.html as raw HTML", () => {
        const { document } = render("button", { html: "<span>Raw</span>" });
        const el = document.querySelector("button");
        expect(el.querySelector("span")).toBeTruthy();
        expect(el.querySelector("span").textContent).toBe("Raw");
    });

    it("defaults type to 'button'", () => {
        const { document } = render("button", { text: "x" });
        expect(document.querySelector("button").getAttribute("type")).toBe("button");
    });

    it("respects a custom type", () => {
        const { document } = render("button", { text: "x", type: "submit" });
        expect(document.querySelector("button").getAttribute("type")).toBe("submit");
    });

    it("appends params.classes after the base class", () => {
        const { document } = render("button", { text: "x", classes: "extra other" });
        const el = document.querySelector("button");
        expect(el.classList.contains("button")).toBe(true);
        expect(el.classList.contains("extra")).toBe(true);
        expect(el.classList.contains("other")).toBe(true);
    });

    it("renders params.label as aria-label", () => {
        const { document } = render("button", { text: "x", label: "Close dialog" });
        expect(document.querySelector("button").getAttribute("aria-label")).toBe("Close dialog");
    });

    it("omits aria-label when no label is given", () => {
        const { document } = render("button", { text: "x" });
        expect(document.querySelector("button").hasAttribute("aria-label")).toBe(false);
    });

    it("sets id, name, and value when provided", () => {
        const { document } = render("button", {
            text: "x",
            id: "my-btn",
            name: "action",
            value: "go",
        });
        const el = document.querySelector("button");
        expect(el.getAttribute("id")).toBe("my-btn");
        expect(el.getAttribute("name")).toBe("action");
        expect(el.getAttribute("value")).toBe("go");
    });

    it("renders the disabled attribute when disabled is true", () => {
        const { document } = render("button", { text: "x", disabled: true });
        expect(document.querySelector("button").hasAttribute("disabled")).toBe(true);
    });

    it("omits the disabled attribute when disabled is false", () => {
        const { document } = render("button", { text: "x", disabled: false });
        expect(document.querySelector("button").hasAttribute("disabled")).toBe(false);
    });

    it("renders params.attributes as HTML attributes", () => {
        const { document } = render("button", {
            text: "x",
            attributes: { "data-test": "abc", "data-index": "1" },
        });
        const el = document.querySelector("button");
        expect(el.getAttribute("data-test")).toBe("abc");
        expect(el.getAttribute("data-index")).toBe("1");
    });

    it("keeps a pending button focused while a consumer guard ignores a second click", () => {
        const { document } = render("button", {
            text: "Saving",
            attributes: { "aria-busy": "true", "aria-disabled": "true" },
        });
        const el = document.querySelector("button");
        let pending = false;
        let starts = 0;
        el.addEventListener("click", () => {
            if (pending) return;
            pending = true;
            starts += 1;
        });

        el.focus();
        el.click();
        el.click();

        expect(el.disabled).toBe(false);
        expect(el.getAttribute("aria-busy")).toBe("true");
        expect(el.getAttribute("aria-disabled")).toBe("true");
        expect(document.activeElement).toBe(el);
        expect(starts).toBe(1);
    });

    it("renders caller block content when neither text nor html is set", () => {
        const { document } = render("button", {}, "<em>Call</em>");
        const el = document.querySelector("button");
        expect(el.querySelector("em").textContent).toBe("Call");
    });

    it("contains no <style> tag", () => {
        const { html } = render("button", { text: "x" });
        expect(html).not.toContain("<style");
    });

    it("contains no inline style attribute", () => {
        const { html } = render("button", { text: "x" });
        expect(html).not.toContain("style=");
    });

    it("contains no <script> tag", () => {
        const { html } = render("button", { text: "x" });
        expect(html).not.toContain("<script");
    });

    // P96-T38: a theme's staff density (P96-T6) reads data-density on the <button> itself.
    it("passes data-density through attributes to the button", () => {
        const { document } = render("button", {
            text: "Save",
            attributes: { "data-density": "more" },
        });
        expect(document.querySelector("button").getAttribute("data-density")).toBe("more");
    });
});

describe("button disabledFocusable (tasks.md P85-T15, P96-T35)", () => {
    it("renders aria-disabled and the hook instead of the native disabled", () => {
        const b = render("button", {
            text: "Publish",
            disabled: true,
            disabledFocusable: true,
        }).document.querySelector("button");
        expect(b.hasAttribute("disabled")).toBe(false);
        expect(b.getAttribute("aria-disabled")).toBe("true");
        expect(b.hasAttribute("data-disabled-focusable")).toBe(true);
    });

    it("without disabled it changes nothing; without it a disabled button is natively disabled", () => {
        const plain = render("button", {
            text: "Publish",
            disabledFocusable: true,
        }).document.querySelector("button");
        expect(plain.hasAttribute("aria-disabled")).toBe(false);
        expect(plain.hasAttribute("disabled")).toBe(false);
        const native = render("button", { text: "Publish", disabled: true }).document.querySelector(
            "button",
        );
        expect(native.hasAttribute("disabled")).toBe(true);
        expect(native.hasAttribute("aria-disabled")).toBe(false);
    });

    it("autoInit refuses the click before a handler the page attached first, as an onclick attribute is", () => {
        const { document } = render("button", {
            text: "Send",
            disabled: true,
            disabledFocusable: true,
        });
        const b = document.querySelector("button");
        let clicks = 0;
        b.addEventListener("click", () => (clicks += 1));
        const cleanups = autoInit(document);
        b.click();
        expect(clicks).toBe(0);
        cleanups.forEach((cleanup) => cleanup?.());
    });

    it("autoInit refuses its clicks: no form submission, no later listener; an ordinary button again once enabled", () => {
        const { document } = render("button", {
            text: "Send",
            type: "submit",
            disabled: true,
            disabledFocusable: true,
        });
        const b = document.querySelector("button");
        const form = document.createElement("form");
        document.body.append(form);
        form.append(b);
        const cleanups = autoInit(document);
        let submits = 0;
        let clicks = 0;
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            submits += 1;
        });
        b.addEventListener("click", () => (clicks += 1));
        b.click();
        expect(submits).toBe(0);
        expect(clicks).toBe(0);
        b.removeAttribute("aria-disabled");
        b.click();
        expect(submits).toBe(1);
        expect(clicks).toBe(1);
        cleanups.forEach((cleanup) => cleanup?.());
    });
});
