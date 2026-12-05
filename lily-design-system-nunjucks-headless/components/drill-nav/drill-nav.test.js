// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { autoInit } from "./drill-nav.js";
import { render } from "../../test/render.js";

const inner =
    '<ol class="drill-list"><li class="drill-list-item" data-value="two"><button class="drill-button" type="button">Two</button>' +
    '<ol class="drill-list"><li class="drill-list-item"><button class="drill-back-button" type="button">Back</button></li></ol></li></ol>';

describe("drill-nav behaviour", () => {
    it("shows one level and fires lily-change with the path", () => {
        document.body.innerHTML = render("drill-nav", { label: "Menu", html: inner }).html;
        const paths = [];
        document.addEventListener("lily-change", (e) => paths.push(e.detail.path));
        const [controller] = autoInit();
        const open = document.querySelector(".drill-button");
        expect(document.querySelector(".drill-list .drill-list").hidden).toBe(true);
        open.click();
        document.querySelector(".drill-back-button").click();
        expect(paths).toEqual([["two"], []]);
        expect(document.activeElement).toBe(open);
        controller.destroy();
    });
});
