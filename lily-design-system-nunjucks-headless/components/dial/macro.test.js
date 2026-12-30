import { describe, it, expect } from "vitest";
import { render } from "../../test/render.js";
import { autoInit } from "../widget-init.js";
import { on } from "../../test/keys.js";

describe("dial", () => {
    it("renders a <div role=slider> with its value, as Svelte", () => {
        const { document } = render("dial", { id: "d", value: 50, label: "Volume" });
        const el = document.querySelector("div.dial");
        expect(el.getAttribute("role")).toBe("slider");
        expect(el.getAttribute("tabindex")).toBe("0");
        expect(el.getAttribute("aria-label")).toBe("Volume");
        expect([
            el.getAttribute("aria-valuenow"),
            el.getAttribute("aria-valuemin"),
            el.getAttribute("aria-valuemax"),
        ]).toEqual(["50", "0", "100"]);
    });

    it("takes part in a form through a hidden input when named", () => {
        const { document } = render("dial", { name: "vol", value: 20, label: "Volume" });
        expect(document.querySelector('.dial input[type="hidden"]').getAttribute("name")).toBe(
            "vol",
        );
    });

    it("is out of the tab order and aria-disabled when disabled", () => {
        const el = render("dial", { label: "Volume", disabled: true }).document.querySelector(
            ".dial",
        );
        expect(el.getAttribute("tabindex")).toBe("-1");
        expect(el.getAttribute("aria-disabled")).toBe("true");
    });

    it("contains no <style> or <script> tags", () => {
        const { html } = render("dial", {});
        expect(html).not.toContain("<style");
        expect(html).not.toContain("<script");
    });
});

describe("dial keys", () => {
    it("arrows move one step, Shift ten, Home and End the ends, mirrored to the form", () => {
        const { document } = render("dial", { label: "Volume", value: 50, name: "vol" });
        autoInit(document);
        const dial = document.querySelector(".dial");
        const field = dial.querySelector("input");
        expect(on(dial).press("ArrowRight", { shiftKey: true }).defaultPrevented).toBe(true);
        expect(dial.getAttribute("aria-valuenow")).toBe("60");
        on(dial).press("ArrowDown");
        expect(dial.getAttribute("aria-valuenow")).toBe("59");
        on(dial).press("End");
        expect(dial.getAttribute("aria-valuenow")).toBe("100");
        on(dial).press("Home");
        expect(dial.getAttribute("aria-valuenow")).toBe("0");
        expect(field.value).toBe("0");
        expect(dial.dataset.value).toBe("0");
    });

    it("ignores keys while disabled", () => {
        const { document } = render("dial", { label: "Volume", value: 50, disabled: true });
        autoInit(document);
        const dial = document.querySelector(".dial");
        on(dial).press("ArrowRight");
        expect(dial.getAttribute("aria-valuenow")).toBe("50");
    });
});

describe("dial and modifier keys", () => {
    it("leaves Alt, Ctrl and Meta to the browser", async () => {
        const { document } = render("dial", { label: "Volume" });
        autoInit(document);
        // With Alt, Ctrl or Meta held the key is the browser's (tasks.md P69-T2).
        const el = document.querySelector(".dial");
        const before = el.getAttribute("aria-valuenow");
        for (const modifier of ["altKey", "ctrlKey", "metaKey"]) {
            const event = new document.defaultView.KeyboardEvent("keydown", {
                key: "ArrowUp",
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

it("resets the dial and submitted value before an immediate step, respecting cancellation and disposal", async () => {
    const { document } = render("dial", {
        label: "Volume",
        name: "volume",
        value: 0.2,
        step: 0.1,
        max: 1,
        attributes: { form: "external" },
    });
    const form = document.body.appendChild(document.createElement("form"));
    form.id = "external";
    const dial = document.querySelector(".dial");
    const cleanups = autoInit(document);
    const read = () => [
        dial.dataset.value,
        dial.getAttribute("aria-valuenow"),
        new document.defaultView.FormData(form).get("volume"),
    ];
    const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
    on(dial).press("End");
    form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    form.reset();
    await settle();
    expect(read()).toEqual(["1", "1", "1"]);
    form.reset();
    on(dial).press("ArrowUp");
    await settle();
    expect(read()).toEqual(["0.3", "0.3", "0.3"]);
    form.reset();
    await settle();
    expect(read()).toEqual(["0.2", "0.2", "0.2"]);
    on(dial).press("End");
    form.reset();
    cleanups.forEach((stop) => stop());
    await settle();
    expect(read()).toEqual(["1", "1", "1"]);
});

it("does not consume nested or composing keys or submit disabled dials", () => {
    const { document } = render("dial", {
        label: "Volume",
        value: 50,
        name: "volume",
        disabled: true,
    });
    const form = document.body.appendChild(document.createElement("form"));
    const dial = form.appendChild(document.querySelector(".dial"));
    autoInit(document);
    expect(new document.defaultView.FormData(form).has("volume")).toBe(false);
    dial.removeAttribute("aria-disabled");
    const child = dial.appendChild(document.createElement("input"));
    expect(on(child).press("Home").defaultPrevented).toBe(false);
    expect(on(dial).press("End", { isComposing: true }).defaultPrevented).toBe(false);
    expect(dial.dataset.value).toBe("50");
});

it("collapses reversed limits before rendering the default and submitted value", () => {
    const { document } = render("dial", {
        label: "Volume",
        min: 15,
        max: 5,
        value: 30,
        name: "volume",
    });
    const dial = document.querySelector(".dial");
    expect(
        ["aria-valuemin", "aria-valuemax", "aria-valuenow"].map((a) => dial.getAttribute(a)),
    ).toEqual(["15", "15", "15"]);
    expect(dial.querySelector("input").value).toBe("15");
});

it("--dial-value is the position within the range, and the caller's style is kept", () => {
    const { document } = render("dial", {
        value: 30,
        min: 20,
        max: 60,
        attributes: { style: "color: red" },
    });
    autoInit(document);
    const dial = document.querySelector(".dial");
    expect(dial.style.getPropertyValue("--dial-value")).toBe("25");
    expect(dial.style.color).toBe("red");
    dial.dispatchEvent(
        new dial.ownerDocument.defaultView.KeyboardEvent("keydown", {
            key: "ArrowRight",
            bubbles: true,
        }),
    );
    expect(dial.style.getPropertyValue("--dial-value")).toBe("27.5");
    expect(dial.style.color).toBe("red");
});
