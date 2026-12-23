import { describe, it, expect } from "vitest";
import { render } from "../../test/render.js";
import { autoInit } from "../widget-init.js";
import { on } from "../../test/keys.js";

describe("slider-button", () => {
    it("renders a <button role=slider> with no English label", () => {
        const { document } = render("slider-button", {});
        const el = document.querySelector("button.slider-button");
        expect(el).toBeTruthy();
        expect(el.getAttribute("role")).toBe("slider");
        expect(el.hasAttribute("aria-label")).toBe(false);
    });

    it("respects custom labels and disabled", () => {
        const { document } = render("slider-button", {
            label: "Slide to delete",
            confirmedLabel: "Deleted",
            disabled: true,
        });
        const el = document.querySelector("button");
        expect(el.getAttribute("aria-label")).toBe("Slide to delete");
        expect(el.getAttribute("data-confirmed-label")).toBe("Deleted");
        expect(el.disabled).toBe(true);
    });

    it("contains no <style> or <script> tags", () => {
        const { html } = render("slider-button", {});
        expect(html).not.toContain("<style");
        expect(html).not.toContain("<script");
    });
});

describe("slider-button keys", () => {
    it("slides on the arrows and confirms at the end", () => {
        const { document } = render("slider-button", { label: "Slide to delete" });
        autoInit(document);
        const button = document.querySelector(".slider-button");
        let confirmed = 0;
        button.addEventListener("confirm", () => confirmed++);
        on(button).press("ArrowRight");
        expect(button.getAttribute("aria-valuenow")).toBe("10");
        on(button).press("ArrowLeft");
        expect(button.getAttribute("aria-valuenow")).toBe("0");
        on(button).press("Enter");
        expect(confirmed).toBe(1);
    });
});

describe("slider-button in right-to-left", () => {
    // The horizontal arrows swap where the computed direction is rtl (tasks.md P68-T1).
    it("swaps the left and right arrows", () => {
        const { document } = render("slider-button", { label: "Confirm" });
        autoInit(document);
        const el = document.querySelector(".slider-button");
        el.style.direction = "rtl";
        on(el).press("ArrowLeft");
        expect(el.getAttribute("aria-valuenow")).toBe("10");
        on(el).press("ArrowRight");
        expect(el.getAttribute("aria-valuenow")).toBe("0");
    });
});

describe("slider-button and modifier keys", () => {
    it("leaves Alt, Ctrl and Meta to the browser", async () => {
        const { document } = render("slider-button", { label: "L" });
        autoInit(document);
        // With Alt, Ctrl or Meta held the key is the browser's (tasks.md P69-T2).
        const el = document.querySelector(".slider-button");
        const before = el.getAttribute("aria-valuenow");
        for (const modifier of ["altKey", "ctrlKey", "metaKey"]) {
            const event = new document.defaultView.KeyboardEvent("keydown", {
                key: "ArrowRight",
                bubbles: true,
                cancelable: true,
                [modifier]: true,
            });
            el.dispatchEvent(event);
            expect(event.defaultPrevented).toBe(false);
        }
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(el.getAttribute("aria-valuenow")).toBe(before);
    });
});

it("repeated, composing and handled keys cannot confirm and Escape cancels partial progress", () => {
    const { document } = render("slider-button", {
        label: "Confirm",
        attributes: { "data-step": "-1" },
    });
    autoInit(document);
    const button = document.querySelector(".slider-button");
    let count = 0;
    button.addEventListener("confirm", () => count++);
    for (const init of [{ repeat: true }, { isComposing: true }, { keyCode: 229 }, {}]) {
        const event = new document.defaultView.KeyboardEvent("keydown", {
            key: "Enter",
            bubbles: true,
            cancelable: true,
            ...init,
        });
        if (!Object.keys(init).length) event.preventDefault();
        button.dispatchEvent(event);
    }
    expect(count).toBe(0);
    on(button).press("ArrowUp");
    expect(button.getAttribute("aria-valuenow")).toBe("10");
    on(button).press("Escape");
    expect(button.getAttribute("aria-valuenow")).toBe("0");
    on(button).press("End");
    expect(count).toBe(1);
});
