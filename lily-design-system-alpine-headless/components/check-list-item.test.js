// check-list-item.test.js
// CheckListItem component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("li.check-list-item");

describe("CheckListItem", () => {
    it("renders the element with its base class", async () => {
        await mount("check-list-item");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("check-list-item")).toBe(true);
    });

    it("uses the li element", async () => {
        await mount("check-list-item");
        expect(el().tagName.toLowerCase()).toBe("li");
    });
    it("holds a native checkbox in a label, named and valued for a form", async () => {
        await mount("check-list-item");
        const box = el().querySelector(":scope > label > input[type=checkbox]");
        expect(box).not.toBeNull();
        expect(box.getAttribute("name")).not.toBeNull();
        expect(box.getAttribute("value")).not.toBeNull();
    });
    it("links the description, outside the label, to the checkbox", async () => {
        await mount("check-list-item");
        const description = el().querySelector(":scope > .check-list-item-description");
        expect(description.closest("label")).toBeNull();
        expect(description.id).not.toBe("");
        expect(el().querySelector("input").getAttribute("aria-describedby")).toBe(description.id);
    });
    it("x-model on the checkbox binds it both ways", async () => {
        const { readFileSync } = await import("node:fs");
        const markup = readFileSync("components/check-list-item.html", "utf8").replace(
            'type="checkbox"',
            'type="checkbox" x-model="done"',
        );
        await mount(
            "check-list-item",
            `<div x-data="{ done: false }">${markup}<p id="bound" x-text="done ? 'on' : 'off'"></p><button type="button" @click="done = !done">Flip</button></div>`,
        );
        const box = el().querySelector("input");
        expect(document.getElementById("bound").textContent).toBe("off");
        box.click();
        await tick();
        expect(document.getElementById("bound").textContent).toBe("on");
        document.querySelector("button").click();
        await tick();
        expect(box.checked).toBe(false);
    });
});
