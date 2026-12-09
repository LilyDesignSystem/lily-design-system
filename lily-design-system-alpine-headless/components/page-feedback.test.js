// page-feedback.test.js
// PageFeedback component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("section.page-feedback");

describe("PageFeedback", () => {
    it("renders the element with its base class", async () => {
        await mount("page-feedback");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("page-feedback")).toBe(true);
    });

    it("an answer sets answer, shows and focuses its response", async () => {
        await mount("page-feedback");
        await tick();
        el().querySelector(".page-feedback-yes").click();
        await tick();
        expect(window.Alpine.$data(el()).answer).toBe("yes");
        expect(el().getAttribute("data-answer")).toBe("yes");
        expect(el().querySelector(".page-feedback-question").hidden).toBe(true);
        expect(document.activeElement).toBe(el().querySelector(".page-feedback-yes-response"));
    });
});
