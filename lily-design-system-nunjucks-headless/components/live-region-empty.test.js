// Live regions from the Roadmaps integration (tasks.md P85-T5, findings 16 and 20): an empty region has no text at all, so
// a note added later is announced; live: "none" keeps the role and leaves aria-live out, so a modal manager can hide it.
import { describe, it, expect } from "vitest";
import { render } from "../test/render.js";

describe("live regions (P85-T5)", () => {
    for (const [slug, params, role] of [
        ["alert", {}, "alert"],
        ["notification", {}, "status"],
        ["toast", {}, "status"],
    ]) {
        it(`${slug}: live "none" keeps role="${role}" and renders no aria-live`, () => {
            const { document } = render(slug, { ...params, live: "none" }, "x");
            const region = document.querySelector(`.${slug}`);
            expect(region.getAttribute("role")).toBe(role);
            expect(region.hasAttribute("aria-live")).toBe(false);
        });

        it(`${slug}: without it, aria-live stays`, () => {
            const { document } = render(slug, params, "x");
            expect(document.querySelector(`.${slug}`).hasAttribute("aria-live")).toBe(true);
        });
    }
});
