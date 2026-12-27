// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { autoInit } from "./nest-nav.js";
import { render } from "../../test/render.js";

const inner =
    '<ol class="nest-list"><li class="nest-list-item" data-value="two"><button class="nest-button" type="button">Two</button>' +
    '<ol class="nest-list"><li class="nest-list-item"><button class="nest-back-button" type="button">Back</button></li></ol></li></ol>';

describe("nest-nav behaviour", () => {
    it("keeps the open level when a listener edits its copy of the event path", async () => {
        document.body.innerHTML = render("nest-nav", { label: "Menu", html: inner }).html;
        const root = document.querySelector(".nest-nav");
        root.addEventListener("lily-change", (event) => event.detail.path.pop());
        const [controller] = autoInit();
        try {
            root.querySelector(".nest-button").click();
            root.querySelector(".nest-list .nest-list").id = "updated";
            await Promise.resolve();
            expect(root.dataset.depth).toBe("1");
            expect(root.querySelector(".nest-button").getAttribute("aria-controls")).toBe(
                "updated",
            );
            expect(document.activeElement).toBe(root.querySelector(".nest-back-button"));
        } finally {
            controller.destroy();
        }
    });

    it("shows one level and fires lily-change with the path", () => {
        document.body.innerHTML = render("nest-nav", { label: "Menu", html: inner }).html;
        const paths = [];
        document.addEventListener("lily-change", (e) => paths.push(e.detail.path));
        const [controller] = autoInit();
        const open = document.querySelector(".nest-button");
        expect(document.querySelector(".nest-list .nest-list").hidden).toBe(true);
        open.click();
        document.querySelector(".nest-back-button").click();
        expect(paths).toEqual([["two"], []]);
        expect(document.activeElement).toBe(open);
        controller.destroy();
    });
});
