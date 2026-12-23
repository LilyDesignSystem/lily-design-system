// international-patient-summary.test.js
// InternationalPatientSummary component test

const path = require("path");

describe("InternationalPatientSummary", function () {
    beforeEach(async function () {
        await browser.url(
            "file://" + path.resolve(__dirname, "international-patient-summary.html"),
        );
    });

    it("each contents link reaches its own named section and agrees with its status", async function () {
        const links = await $$("nav.international-patient-summary-contents a");
        expect(links.length).toBe(3);
        for (const link of links) {
            await link.click();
            const section = await $("section:target");
            expect(await section.getComputedLabel()).toBe(await link.getComputedLabel());
            const item = await link.parentElement();
            for (const attr of ["data-section", "data-status"]) {
                expect(await section.getAttribute(attr)).toBe(await item.getAttribute(attr));
            }
        }
    });

    it("renders an article named by its label, banner first and details last", async function () {
        const article = await $("article.international-patient-summary");
        await expect(article).toExist();
        expect(await article.getAttribute("aria-label")).toBe("Patient summary");
        const classes = await browser.execute(() =>
            [...document.querySelector("article").children].map((c) => c.getAttribute("class")),
        );
        expect(classes[0]).toBe("international-patient-summary-banner");
        expect(classes[classes.length - 1]).toBe("international-patient-summary-details");
    });

    // HC-C10: a missing medication summary has both a contents link and a status in words.
    it("shows a missing required section in words, with a contents link to it", async function () {
        const missing = await $('section[data-section="medications"]');
        expect(await missing.getAttribute("data-status")).toBe("omitted");
        expect(await missing.getAttribute("data-required")).toBe("true");
        expect(await missing.$(".international-patient-summary-section-status").getText()).toBe(
            "Section missing from document",
        );
        const link = await $(
            'nav.international-patient-summary-contents a[href="#international-patient-summary-medications"]',
        );
        await expect(link).toExist();
    });
});
