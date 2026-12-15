import { describe, it, expect } from "vitest";
import { render } from "../../test/render.js";
import { autoInit } from "../widget-init.js";
import { on } from "../../test/keys.js";

describe("dialog", () => {
    it("renders a <dialog> with the base class", () => {
        const { document } = render("dialog", {});
        expect(document.querySelector("dialog.dialog")).toBeTruthy();
    });

    it("sets id, aria-labelledby, aria-describedby", () => {
        const { document } = render("dialog", {
            id: "d1",
            labelledBy: "t1",
            describedBy: "d1-desc",
        });
        const el = document.querySelector("dialog");
        expect(el.getAttribute("id")).toBe("d1");
        expect(el.getAttribute("aria-labelledby")).toBe("t1");
        expect(el.getAttribute("aria-describedby")).toBe("d1-desc");
    });

    it("falls back to aria-label when labelledBy is absent", () => {
        const { document } = render("dialog", { label: "Confirm" });
        expect(document.querySelector("dialog").getAttribute("aria-label")).toBe("Confirm");
    });

    it("sets the open attribute when params.open is true", () => {
        const { document } = render("dialog", { open: true });
        expect(document.querySelector("dialog").hasAttribute("open")).toBe(true);
    });

    it("renders caller block content", () => {
        const { document } = render("dialog", { labelledBy: "t" }, '<h2 id="t">Title</h2>');
        expect(document.querySelector("dialog h2").textContent).toBe("Title");
    });

    it("appends params.classes", () => {
        const { document } = render("dialog", { classes: "narrow" });
        expect(document.querySelector("dialog.dialog.narrow")).toBeTruthy();
    });

    it("contains no <style> or <script> tags", () => {
        const { html } = render("dialog", {});
        expect(html).not.toContain("<style");
        expect(html).not.toContain("<script");
        expect(html).not.toContain("style=");
    });
});

describe("dialog keys", () => {
    it("modal and open: opened with showModal, which gives it Escape and a focus trap", () => {
        const { document } = render("dialog", { label: "X", open: true, modal: true });
        const dialog = document.querySelector("dialog");
        let modal = 0;
        dialog.close = () => dialog.removeAttribute("open");
        dialog.showModal = () => modal++;
        autoInit(document);
        expect(modal).toBe(1);
    });

    it("open alone stays in place", () => {
        const { document } = render("dialog", { label: "X", open: true });
        let modal = 0;
        document.querySelector("dialog").showModal = () => modal++;
        autoInit(document);
        expect(modal).toBe(0);
    });
});

// A mandatory dialog (tasks.md P85-T20, from the Roadmaps integration).
describe("dialog dismissible", () => {
    it("dismissible false renders data-dismissible, and autoInit keeps it open on the native cancel request", () => {
        const { document } = render("dialog", { label: "Session expired", dismissible: false });
        const dialog = document.querySelector("dialog");
        expect(dialog.getAttribute("data-dismissible")).toBe("false");
        const cleanups = autoInit(document);
        const cancel = new document.defaultView.Event("cancel", { cancelable: true });
        dialog.dispatchEvent(cancel);
        expect(cancel.defaultPrevented).toBe(true);
        for (const cleanup of cleanups) cleanup?.();
        const again = new document.defaultView.Event("cancel", { cancelable: true });
        dialog.dispatchEvent(again);
        expect(again.defaultPrevented).toBe(false);
    });

    it("by default renders no data-dismissible and leaves the cancel request alone", () => {
        const { document } = render("dialog", { label: "Member" });
        const dialog = document.querySelector("dialog");
        expect(dialog.hasAttribute("data-dismissible")).toBe(false);
        autoInit(document);
        const cancel = new document.defaultView.Event("cancel", { cancelable: true });
        dialog.dispatchEvent(cancel);
        expect(cancel.defaultPrevented).toBe(false);
    });
});
