import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// WCAG conformance smoke check across the HTML + CSS + JS examples app.
// Component-detail pages are served as
// /components/component.html?slug={slug}.

const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

// Rules axe gets wrong on one page, each with its reason.
// /tree-nav.html: an open branch is a treeitem named by its own link (aria-labelledby), as it should be; axe counts the
// pages nested inside it as its visible text and reports label-content-name-mismatch (WCAG 2.5.3). The nested pages
// are their own treeitems with their own names, as in the WAI-ARIA tree pattern.
const falsePositives: Record<string, string[]> = {
    "/tree-nav.html": ["label-content-name-mismatch"],
};

// Every page's <head> runs assets/js/theme-boot.js: a parser-blocking
// classic script, but the <link rel="stylesheet"> it appendChild()s is
// not — a dynamically-appended stylesheet doesn't make the browser block
// first paint on it the way a static <link> in the source HTML does. The
// button CSS also transitions background-color/color over 120ms, so a
// scan that lands in that window can sample a part-way blended colour
// instead of the settled theme colour.
//
// This intermittently failed axe's color-contrast rule on
// /navigation-and-menus.html's mobile-menu button: repeated
// getComputedStyle + pixel sampling always settled on white-on-blue at a
// contrast well over 7:1, while the flaky axe report showed a
// grey-on-mid-blue reading that changed between runs — the same
// dynamically-appended-stylesheet race already root-caused and fixed for
// the Blazor examples app's /components/dialog (P7-T17). Wait for the
// theme stylesheet to actually parse, and let the transition settle,
// before scanning here too.
async function gotoAndWaitForTheme(page: Page, path: string) {
    await page.goto(path);
    await page.waitForFunction(() => {
        const link = document.querySelector(
            "link[data-lily-theme-picker]",
        ) as HTMLLinkElement | null;
        return link !== null && link.sheet !== null;
    });
    await page.waitForTimeout(300);
}

async function expectNoViolations(page: import("@playwright/test").Page, label: string) {
    // Let CSS transitions finish first: the themes fade button colours over
    // 120ms, and axe sampling mid-fade reports a false contrast failure (seen in
    // Firefox, P18-T1). An open dialog fades in when the theme arrives, so its opacity is read too: that also makes the
    // browser apply pending styles, without which WebKit once listed no animation and axe scanned a half-faded dialog
    // (P108-T9). Endless animations (spinners) are not waited for.
    await page
        .waitForFunction(
            () =>
                [...document.querySelectorAll("dialog[open]")].every(
                    (dialog) => getComputedStyle(dialog).opacity === "1",
                ) &&
                document
                    .getAnimations()
                    .every(
                        (a) =>
                            a.playState !== "running" ||
                            a.effect?.getComputedTiming().iterations === Infinity,
                    ),
            undefined,
            { timeout: 5000 },
        )
        .catch(() => undefined);
    const results = await new AxeBuilder({ page })
        .withTags(wcagTags)
        .disableRules(falsePositives[label] ?? [])
        .analyze();
    if (results.violations.length > 0) {
        const summary = results.violations
            .map(
                (v) =>
                    `  - ${v.id} (${v.impact}): ${v.help}\n` +
                    v.nodes.map((n) => `    ${n.target}: ${n.failureSummary}`).join("\n"),
            )
            .join("\n");
        throw new Error(
            `axe found ${results.violations.length} WCAG violations on ${label}:\n${summary}`,
        );
    }
}

test.describe("accessibility: top-level routes", () => {
    test("home /", async ({ page }) => {
        await gotoAndWaitForTheme(page, "/");
        await expectNoViolations(page, "home");
    });

    test("catalog /components/", async ({ page }) => {
        await gotoAndWaitForTheme(page, "/components/");
        await expectNoViolations(page, "/components/");
    });
});

const componentSamples = [
    "button",
    "text-input",
    "data-table",
    "description-list",
    "description-list-item",
    "dialog",
    "badge",
    "breadcrumb-nav",
    "check-list",
    "header",
    "footer",
    "grail-layout",
    "select",
    "fieldset",
    "figure",
    "progress",
    "meter",
];

test.describe("accessibility: component-detail samples", () => {
    for (const slug of componentSamples) {
        test(`component.html?slug=${slug}`, async ({ page }) => {
            await gotoAndWaitForTheme(page, `/components/component.html?slug=${slug}`);
            await expectNoViolations(page, `/components/component.html?slug=${slug}`);
        });
    }
});

// Static-file paths in this app are flat `.html` files (not directory
// index files), so the URL has the `.html` extension. Trailing-slash
// directory URLs would 404 to an empty document.
const composedPages = [
    "/contact-form.html",
    "/dashboard.html",
    "/dialog-flow.html",
    "/nest-nav.html",
    "/rail-nav.html",
    "/tree-nav.html",
    "/logo-slot.html",
    "/filter.html",
    "/whole-card-link.html",
    "/whole-item-link.html",
    "/table-row-details.html",
    "/hiding-tool-bar.html",
    "/file-upload-form.html",
    "/navigation-and-menus.html",
    "/page-layout.html",
    "/funding.html",
    "/election-information.html",
    "/handover.html",
    "/registration.html",
    "/volunteering.html",
    "/referral-pathway.html",
    "/booking-change.html",
    "/fieldwork.html",
    "/community-visits.html",
    "/immunization-coverage.html",
    "/report-a-streetlight.html",
    "/ward-board.html",
    "/flow-board.html",
    "/results-inbox.html",
    "/observations-chart.html",
    "/find-patient.html",
    "/patient-summary.html",
    "/chat-interface.html",
    "/rating-and-feedback.html",
    "/search-and-filter.html",
    "/settings-page.html",
    "/tabbed-interface.html",
    "/task-management.html",
    "/timeline-and-cards.html",
    "/demos/theme-select.html",
];

test.describe("accessibility: composed-page demos", () => {
    for (const route of composedPages) {
        test(route, async ({ page }) => {
            await gotoAndWaitForTheme(page, route);
            await expectNoViolations(page, route);
        });
    }
});
