// flex-stack.test.js
// FlexStack component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("div.flex-stack");

describe("FlexStack", () => {
    it("renders the element with its base class", async () => {
        await mount("flex-stack");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("flex-stack")).toBe(true);
    });

    it("uses the div element", async () => {
        await mount("flex-stack");
        expect(el().tagName.toLowerCase()).toBe("div");
    });
    it("documents the layout without a style attribute (P96-T28)", async () => {
        const { readFileSync } = await import("node:fs");
        const text = readFileSync("components/flex-stack.html", "utf8");
        expect(text).toContain("Without a style attribute");
        expect(text).toContain('data-gap="md"');
    });

    it("a stack written without a style attribute keeps none once Alpine starts", async () => {
        await mount(
            "flex-stack",
            '<div class="flex-stack" data-direction="row" data-gap="md"><span>A</span></div>',
        );
        expect(el().hasAttribute("style")).toBe(false);
        expect(el().getAttribute("data-gap")).toBe("md");
    });
});
