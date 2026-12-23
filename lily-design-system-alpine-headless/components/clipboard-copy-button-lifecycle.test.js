import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { mount, snippet, tick } from "../test/mount.js";

async function setup(duration = 2000) {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    const slug = "clipboard-copy-button";
    const body = await mount(
        slug,
        snippet(slug).replace("'text to copy'", "'sample', " + duration),
    );
    const button = body.querySelector("button");
    const success = vi.fn(),
        failure = vi.fn();
    button.addEventListener("lily-success", success);
    button.addEventListener("lily-error", failure);
    return { button, writeText, success, failure };
}

describe("ClipboardCopyButton feedback", () => {
    it("Enter and Space each copy once without moving focus or changing the name", async () => {
        const { button } = await setup();
        button.setAttribute("aria-label", "Copy");
        const user = userEvent.setup();
        const write = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
        await user.tab();
        expect(document.activeElement).toBe(button);
        await user.keyboard("{Enter}");
        expect(write).toHaveBeenCalledOnce();
        await user.keyboard(" ");
        expect(write.mock.calls).toEqual([["sample"], ["sample"]]);
        expect(document.activeElement).toBe(button);
        expect(button.getAttribute("aria-label")).toBe("Copy");
        write.mockRestore();
    });

    it("ignores disabled clicks, clears expired feedback and reports rejected writes", async () => {
        const { button, writeText, success, failure } = await setup(0);
        button.setAttribute("aria-disabled", "true");
        button.click();
        expect(writeText).not.toHaveBeenCalled();
        button.removeAttribute("aria-disabled");
        button.click();
        await tick();
        await tick();
        expect(success).toHaveBeenCalledOnce();
        expect(button.dataset.copied).toBe("false");
        const error = Error("denied");
        writeText.mockRejectedValueOnce(error);
        button.click();
        await tick();
        expect(failure.mock.calls[0][0].detail.error).toBe(error);
    });

    it("ignores a late rejection after another copy and a late success after removal", async () => {
        const { button, writeText, success, failure } = await setup();
        let reject, resolve;
        writeText.mockReturnValueOnce(
            new Promise((_, r) => {
                reject = r;
            }),
        );
        button.click();
        button.click();
        await tick();
        reject(Error("old"));
        await tick();
        expect(failure).not.toHaveBeenCalled();
        expect(button.dataset.copied).toBe("true");
        writeText.mockReturnValueOnce(
            new Promise((r) => {
                resolve = r;
            }),
        );
        button.click();
        await tick();
        expect(button.dataset.copied).toBe("false");
        button.remove();
        await tick();
        resolve();
        await tick();
        expect(success).toHaveBeenCalledOnce();
    });
});
