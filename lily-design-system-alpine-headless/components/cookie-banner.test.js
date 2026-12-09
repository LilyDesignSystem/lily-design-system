// cookie-banner.test.js
// CookieBanner component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("section.cookie-banner");

describe("CookieBanner", () => {
    it("renders the element with its base class", async () => {
        await mount("cookie-banner");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("cookie-banner")).toBe(true);
    });

    it("a choice sets decision, shows and focuses its confirmation; hide hides", async () => {
        await mount("cookie-banner");
        await tick();
        el().querySelector(".cookie-banner-accept").click();
        await tick();
        expect(window.Alpine.$data(el()).decision).toBe("accepted");
        expect(el().getAttribute("data-decision")).toBe("accepted");
        expect(el().querySelector(".cookie-banner-question").hidden).toBe(true);
        expect(document.activeElement).toBe(el().querySelector(".cookie-banner-accepted"));
        el().querySelector(".cookie-banner-hide").click();
        await tick();
        expect(el().hidden).toBe(true);
    });
});
