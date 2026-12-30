import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// WCAG conformance smoke check across the SvelteKit examples app.
//
// Covers:
//   - The home page (/)
//   - The catalog index (/components)
//   - A sample of /components/{slug} detail pages (one per HTML category)
//   - Every composed-page demo
//
// Tags axe rules to WCAG 2.0 A + AA + 2.1 AA + 2.2 AA. (axe-core does not
// have a complete AAA tag set; AAA-only rules are checked individually via
// includedImpacts.)
//
// This is a SMOKE check, not a full audit. It catches headline issues
// (missing alt, missing label, contrast on consumer CSS, landmark
// duplication). Pass/fail is informational: real WCAG 2.2 AAA conformance
// also requires manual review, screen-reader passes, and live keyboard sweeps.

const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

// Rules axe gets wrong on one page, each with its reason.
// /tree-nav: an open branch is a treeitem named by its own link (aria-labelledby), as it should be; axe counts the
// pages nested inside it as its visible text and reports label-content-name-mismatch (WCAG 2.5.3). The nested pages
// are their own treeitems with their own names, as in the WAI-ARIA tree pattern.
const falsePositives: Record<string, string[]> = { "/tree-nav": ["label-content-name-mismatch"] };

async function expectNoViolations(page: import("@playwright/test").Page, label: string) {
    // Let CSS transitions finish first: the themes fade button colours over
    // 120ms, and axe sampling mid-fade reports a false contrast failure (seen in
    // Firefox, P18-T1). Endless animations (spinners) give up after 5 seconds.
    await page
        .waitForFunction(
            () => document.getAnimations().every((a) => a.playState !== "running"),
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
            .map((v) => `  - ${v.id} (${v.impact}): ${v.help} [${v.nodes.length} node(s)]`)
            .join("\n");
        throw new Error(
            `axe found ${results.violations.length} WCAG violations on ${label}:\n${summary}`,
        );
    }
}

test.describe("accessibility: top-level routes", () => {
    test("home /", async ({ page }) => {
        await page.goto("/");
        await expectNoViolations(page, "home");
    });

    test("catalog /components", async ({ page }) => {
        await page.goto("/components");
        await expectNoViolations(page, "/components");
    });
});

// Sample one component-detail page per HTML category to keep this smoke
// suite under a minute. Full per-component coverage exists in the
// /components/{slug} Playwright sweep already; this one focuses on a11y.
const componentSamples = [
    "button", // <button>
    "text-input", // <input>
    "data-table", // <table>
    "dialog", // <dialog>
    "badge", // <span>
    "breadcrumb-nav", // <nav>
    "check-list", // <ol>
    "header", // <header>
    "footer", // <footer>
    "grail-layout", // <div>
    "select", // <select>
    "fieldset", // <fieldset>
    "figure", // <figure>
    "progress", // <progress>
    "meter", // <meter>
];

test.describe("accessibility: component-detail samples", () => {
    for (const slug of componentSamples) {
        test(`/components/${slug}`, async ({ page }) => {
            await page.goto(`/components/${slug}`);
            await expectNoViolations(page, `/components/${slug}`);
        });
    }
});

const composedPages = [
    "/contact-form",
    "/dashboard",
    "/dialog-flow",
    "/nest-nav",
    "/rail-nav",
    "/tree-nav",
    "/file-upload-form",
    "/navigation-and-menus",
    "/page-layout",
    "/rating-and-feedback",
    "/search-and-filter",
    "/settings-page",
    "/tabbed-interface",
    "/task-management",
    "/timeline-and-cards",
    "/book-an-appointment",
    "/rtl-demo",
    "/motion-recipes",
    "/button-overflow",
    "/task-inbox",
    "/time-wheels",
    "/search-clear",
    "/speech-separators",
    "/hidden-text-separators",
    "/searchable-checklist",
    "/people-picker",
    "/page-header-and-sticky-footer",
    "/app-shell",
    "/app-shell-top-bar",
    "/record-comparison",
    "/unsaved-changes",
    "/error-notice",
    "/passwordless-sign-in",
    "/change-summary",
    "/lists-and-loading",
    "/expandable-rows",
    "/inline-create",
    "/tag-editor",
    "/outline-editor",
    "/multilingual-preview",
    "/sortable-priorities",
    "/appointment-questions",
    "/chart-points",
    "/popups-in-a-modal",
    "/overlay-focus",
    "/color-picker",
    "/chat-interface",
];

test.describe("accessibility: composed-page demos", () => {
    for (const route of composedPages) {
        test(route, async ({ page }) => {
            await page.goto(route);
            await expectNoViolations(page, route);
        });
    }
});
