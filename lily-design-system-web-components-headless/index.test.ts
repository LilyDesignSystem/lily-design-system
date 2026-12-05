// End-to-end smoke test for the built package: imports the real dist/
// bundle (not the source), confirms every one of the 30 components in
// this partial catalog self-registers its custom element tag, and
// exercises one end-to-end render through the public entry point.
//
// This is the check that would have caught react-headless's historical
// "main: index.js that was never built" defect (see build.mjs) had it
// existed there — run `pnpm build` before `pnpm test` for this file to
// see the real dist output; vitest resolves it via the package's own
// `exports` map.
import * as fs from "node:fs";
import * as path from "node:path";

import { describe, expect, test } from "vitest";

const SLUGS = fs
    .readdirSync(path.join(__dirname, "components"))
    .filter(
        (name) => name.endsWith(".ts") && !name.endsWith(".test.ts") && !name.includes(".stories."),
    )
    .map((name) => name.slice(0, -".ts".length));

describe("dist/index.js (built package entry point)", () => {
    test("registers a lily-{slug} custom element for every component in the catalog", async () => {
        await import("./dist/index.js");

        for (const slug of SLUGS) {
            expect(
                customElements.get(`lily-${slug}`),
                `lily-${slug} should be defined`,
            ).toBeTruthy();
        }
        // The full achievable catalog as of 2026-09-22: 491 canonical
        // components minus the 35 permanently excluded by the wrapper-host
        // limitation (30 table sub-elements + 5 interactive *ListItem
        // families, spec/index.md SS2/SS2.1) = 456, plus 24 more added for
        // the 12 additional national-personal-identifier types (aotearoa,
        // pilipinas, brasil, schweiz, canada, hanguk, nihon, bharat,
        // yisrael, south-africa, mexico, singapore) = 480, plus 24 more
        // added for a further 12 national-personal-identifier types
        // (osterreich, magyarorszag, luxembourg, zhongguo, rossiya,
        // turkiye, argentina, ukrayina, indonesia, prathet-thai, chile,
        // misr) = 504, plus 16 more (2026-10-05: one-time-password-input, multi-select, multi-select-with-extras, empty-state, show-more, kbd-shortcut, thinking, file-tree, the four calendar-*-table views and the four chart families) = 520, plus 16 more (2026-10-06: the seven charts pie / ring / funnel / candlestick / composed / choropleth / sunburst, streaming-text, tool-call and its five inner parts, mark, chat-composer) = 536, plus 10 more (2026-10-22 to 2026-10-24: wheel-picker, middle-truncation, heatmap-chart-with-year-of-days and the seven convert-* divs) = 546, plus picture (2026-10-28) = 547, plus warning-text (2026-10-29) = 548, plus the seven healthcare display components (2026-11-14: observation-view, allergy-record-list, allergy-record-list-item, medication-view, decision-support-card, early-warning-score-view, age-view), plus numeric-rating-scale-picker and body-map, plus the twelve record lists and items (2026-11-14, tasks.md P28-T3), plus the fourteen radio groups and inputs, minus the thirteen pickers they replace (2026-11-15), plus international-patient-summary and its section (2026-11-15), plus duration-view (2026-11-17, tasks.md P29-T6), plus quantity-input-div (P29-T8), plus record-provenance-view (P29-T9), plus repeatable-fieldset (P29-T10), plus range-fieldset (P34-T1), plus the five drill navigation components (2026-12-05, Phase 66), plus rail-nav and rail-link (Phase 67). Then minus the 164 national identifier components, which moved to web-components-headless-identifiers (2026-11-18, spec/headless-identifiers) = 445. Built up across the original P7-T6/P8-T7 slice
        // (33), all 116 + 24 + 24 national personal identifier
        // components, and three more waves covering every remaining
        // category (lists, forms, pickers, links, overlays, tables,
        // media, data-viz, buttons, navigation, content).
        expect(SLUGS.length).toBe(445);
    });

    test("a component rendered via the built bundle behaves like the source version", async () => {
        await import("./dist/index.js");

        document.body.innerHTML = '<lily-button label="Close">Close</lily-button>';
        const button = document.querySelector("button.button") as HTMLButtonElement;

        expect(button).toBeTruthy();
        expect(button.getAttribute("aria-label")).toBe("Close");
    });
});
