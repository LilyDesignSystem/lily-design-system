// @vitest-environment jsdom
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { render } from "../../test/render.js";
import { autoInit } from "../widget-init.js";

describe("ClipboardCopyButton keyboard", () => {
    test("Enter and Space each copy once without moving focus or changing the name", async () => {
        document.body.innerHTML = render("clipboard-copy-button", {
            text: "Copy",
            label: "Copy",
            clipboardText: "sample",
        }).html;
        const stops = autoInit(document);
        const button = document.querySelector("button");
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
        stops.forEach((stop) => stop());
    });
});
