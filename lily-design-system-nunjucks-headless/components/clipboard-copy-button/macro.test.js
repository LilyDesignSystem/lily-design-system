import { autoInit } from "../widget-init.js";
import { describe, it, expect, vi } from "vitest";
import { render } from "../../test/render.js";

describe("clipboard-copy-button", () => {
    function setup(params) {
        const { document } = render("clipboard-copy-button", { text: "Copy", ...params });
        const writeText = vi.fn().mockResolvedValue(undefined);
        Object.defineProperty(document.defaultView.navigator, "clipboard", {
            value: { writeText },
            configurable: true,
        });
        const stops = autoInit(document);
        const button = document.querySelector("button");
        const success = vi.fn(),
            failure = vi.fn();
        document.addEventListener("lily-success", success);
        document.addEventListener("lily-error", failure);
        return {
            document,
            button,
            writeText,
            success,
            failure,
            dispose: () => stops.forEach((stop) => stop()),
        };
    }

    it("reads the current value at click time and cancels feedback on cleanup", async () => {
        const { document, button, writeText, success, failure, dispose } = setup({
            target: "#code",
        });
        const field = document.createElement("input");
        field.id = "code";
        document.body.append(field);
        field.value = "edited";
        button.click();
        await Promise.resolve();
        expect(writeText).toHaveBeenCalledWith("edited");
        expect(success).toHaveBeenCalledOnce();
        expect(button.dataset.copied).toBe("true");
        field.remove();
        button.click();
        expect(failure).toHaveBeenCalledOnce();
        expect(button.dataset.copied).toBe("false");
        dispose();
        button.click();
        expect(failure).toHaveBeenCalledOnce();
    });

    it("honours disabled buttons and explicit empty text even with a target", async () => {
        const { button, writeText, success, dispose } = setup({
            clipboardText: "",
            target: "#missing",
            disabled: true,
        });
        button.click();
        expect(writeText).not.toHaveBeenCalled();
        button.disabled = false;
        button.click();
        dispose();
        await Promise.resolve();
        expect(writeText).toHaveBeenCalledWith("");
        expect(success).not.toHaveBeenCalled();
    });

    it("selects the fallback element's text when the copy fails", async () => {
        const { document, button, writeText, failure, dispose } = setup({
            clipboardText: "sample",
            fallback: "#shown",
        });
        const shown = document.createElement("code");
        shown.id = "shown";
        shown.textContent = "sample";
        document.body.append(shown);
        writeText.mockRejectedValue(new Error("refused"));
        button.click();
        await vi.waitFor(() => expect(failure).toHaveBeenCalledOnce());
        expect(document.getSelection().toString()).toBe("sample");
        dispose();
    });

    it("renders a <button> with the base class and data-module", () => {
        const { document } = render("clipboard-copy-button", {
            clipboardText: "hello",
        });
        const el = document.querySelector("button.clipboard-copy-button");
        expect(el).toBeTruthy();
        expect(el.getAttribute("data-module")).toBe("clipboard-copy-button");
    });

    it("has no English text of its own", () => {
        const { document } = render("clipboard-copy-button", {
            clipboardText: "x",
        });
        expect(document.querySelector("button.clipboard-copy-button").textContent.trim()).toBe("");
    });

    it("respects a custom text", () => {
        const { document } = render("clipboard-copy-button", {
            text: "Copy NHS number",
            clipboardText: "4857773456",
        });
        expect(document.querySelector("button.clipboard-copy-button").textContent.trim()).toBe(
            "Copy NHS number",
        );
    });

    it("sets data-clipboard-text when clipboardText is provided", () => {
        const { document } = render("clipboard-copy-button", {
            clipboardText: "hello",
        });
        expect(
            document
                .querySelector("button.clipboard-copy-button")
                .getAttribute("data-clipboard-text"),
        ).toBe("hello");
    });

    it("sets data-clipboard-target when target is provided", () => {
        const { document } = render("clipboard-copy-button", {
            target: "#code",
        });
        expect(
            document
                .querySelector("button.clipboard-copy-button")
                .getAttribute("data-clipboard-target"),
        ).toBe("#code");
    });

    it("sets aria-label from params.label", () => {
        const { document } = render("clipboard-copy-button", {
            clipboardText: "x",
            label: "Copy to clipboard",
        });
        expect(
            document.querySelector("button.clipboard-copy-button").getAttribute("aria-label"),
        ).toBe("Copy to clipboard");
    });

    it("appends params.classes", () => {
        const { document } = render("clipboard-copy-button", {
            clipboardText: "x",
            classes: "small",
        });
        expect(document.querySelector("button.clipboard-copy-button.small")).toBeTruthy();
    });

    it("contains no <style> or <script> tags", () => {
        const { html } = render("clipboard-copy-button", { clipboardText: "x" });
        expect(html).not.toContain("<style");
        expect(html).not.toContain("<script");
    });
});
