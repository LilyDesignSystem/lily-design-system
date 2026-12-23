// transfer-list.test.js
// TransferList component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("div.transfer-list");
const fill = () => {
    el().querySelector(".transfer-list-source").innerHTML =
        '<ul role="listbox" tabindex="0" aria-label="Available"><li role="option">Admin</li></ul>';
    el().querySelector(".transfer-list-actions").innerHTML =
        '<button type="button" data-transfer-to="target">Add</button>';
    el().querySelector(".transfer-list-target").innerHTML =
        '<ul role="listbox" tabindex="0" aria-label="Selected"></ul>';
    return el().querySelector("[data-transfer-to]");
};
const later = () => new Promise((r) => setTimeout(r, 5));

describe("TransferList", () => {
    it("renders the element with its base class", async () => {
        await mount("transfer-list");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("transfer-list")).toBe(true);
    });

    it('is role="group" with a source and a target section', async () => {
        await mount("transfer-list");
        expect(el().getAttribute("role")).toBe("group");
        expect(el().querySelector("section.transfer-list-source")).not.toBeNull();
        expect(el().querySelector("section.transfer-list-target")).not.toBeNull();
    });
    it("a move button removed during its click still sends focus to the destination", async () => {
        await mount("transfer-list");
        const button = fill();
        const target = el().querySelector('.transfer-list-target [role="listbox"]');
        const icon = button.appendChild(document.createElement("span"));
        button.addEventListener("click", () => button.remove());
        button.focus();
        icon.click();
        await later();
        expect(document.activeElement).toBe(target);
    });

    it("a move leaves focus on an outside control chosen by the app", async () => {
        await mount("transfer-list");
        const button = fill();
        const outside = document.body.appendChild(document.createElement("button"));
        try {
            button.focus();
            button.addEventListener("click", () => {
                button.disabled = true;
                outside.focus();
            });
            button.click();
            await later();
            expect(document.activeElement).toBe(outside);
        } finally {
            outside.remove();
        }
    });
    it("P75-T6 focus stays on the move button while it still has work", async () => {
        await mount("transfer-list");
        const button = fill();
        button.focus();
        button.click();
        await later();
        expect(document.activeElement).toBe(button);
    });
    it("P75-T6 focus follows the items when the move leaves the button disabled", async () => {
        await mount("transfer-list");
        const button = fill();
        button.addEventListener("click", () => (button.disabled = true));
        button.focus();
        button.click();
        await later();
        expect(document.activeElement).toBe(
            el().querySelector('.transfer-list-target [role="listbox"]'),
        );
    });
});
