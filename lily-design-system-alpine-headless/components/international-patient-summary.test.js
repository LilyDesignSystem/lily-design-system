// international-patient-summary.test.js
// InternationalPatientSummary component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("article.international-patient-summary");

describe("InternationalPatientSummary", () => {
    it("renders the element with its base class", async () => {
        await mount("international-patient-summary");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("international-patient-summary")).toBe(true);
    });

    it("uses the article element", async () => {
        await mount("international-patient-summary");
        expect(el().tagName.toLowerCase()).toBe("article");
    });
    // HC-C10: the missing medication summary has a link and words of its own.
    it("links each contents entry to a named section with its current status", async () => {
        await mount("international-patient-summary");
        const links = el().querySelectorAll("nav a");
        expect(links).toHaveLength(3);
        const omitted = el().querySelector(
            'section[data-section="medications"][data-status="omitted"]',
        );
        expect(
            omitted
                .querySelector(".international-patient-summary-section-status")
                .textContent.trim(),
        ).toBe("Section missing from document");
        expect(el().querySelector('nav li[data-section="medications"] a').hash).toBe(
            "#" + omitted.id,
        );
        for (const link of links) {
            const target = document.getElementById(link.hash.slice(1));
            const heading = document.getElementById(target.getAttribute("aria-labelledby"));
            expect(target.contains(heading)).toBe(true);
            expect(heading.textContent.trim()).toBe(link.textContent.trim());
            expect(target.dataset.section).toBe(link.closest("li").dataset.section);
            expect(target.dataset.status).toBe(link.closest("li").dataset.status);
        }
    });
});
