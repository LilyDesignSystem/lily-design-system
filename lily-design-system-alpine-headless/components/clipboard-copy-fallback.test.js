// clipboard-copy-fallback.test.js
// Hand-written, not from generate-components.mjs: the data-clipboard-fallback attribute (tasks.md P85-T9).
import { describe, it, expect, vi } from "vitest";
import { mount } from "../test/mount.js";

describe("ClipboardCopyButton fallback", () => {
    it("selects the fallback element's text when the copy fails", async () => {
        const writeText = vi.fn(() => Promise.reject(new Error("refused")));
        Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
        await mount("clipboard-copy-button");
        const button = document.querySelector("button.clipboard-copy-button");
        const code = document.body.appendChild(document.createElement("code"));
        code.textContent = "sample";
        button.setAttribute("data-clipboard-fallback", "code");
        window.getSelection().removeAllRanges();
        button.click();
        await vi.waitFor(() => expect(window.getSelection().toString()).toBe("sample"));
        expect(button.getAttribute("data-copied")).toBe("false");
    });
});
