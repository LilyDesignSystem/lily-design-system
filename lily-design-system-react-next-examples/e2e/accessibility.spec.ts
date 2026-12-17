import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// WCAG conformance smoke check across the Next.js examples app.
// See the SvelteKit examples app's accessibility.spec.ts for the rationale
// — this file mirrors that pattern for the Next.js route shape.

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

const componentSamples = [
    "button",
    "text-input",
    "data-table",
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
        test(`/components/${slug}`, async ({ page }) => {
            await page.goto(`/components/${slug}`);
            await expectNoViolations(page, `/components/${slug}`);
        });
    }
});

const composedPages = [
    "/book-an-appointment",
    "/contact-form",
    "/dashboard",
    "/dialog-flow",
    "/nest-nav",
    "/rail-nav",
    "/tree-nav",
    "/file-upload-form",
    "/find-patient",
    "/flow-board",
    "/handover",
    "/navigation-and-menus",
    "/observations-chart",
    "/page-layout",
    "/patient-summary",
    "/rating-and-feedback",
    "/results-inbox",
    "/rtl-demo",
    "/search-and-filter",
    "/settings-page",
    "/tabbed-interface",
    "/task-management",
    "/timeline-and-cards",
    "/ward-board",
    "/chat-interface",
    // The compositions ported from the SvelteKit app (tasks.md P96-T42).
    "/searchable-checklist",
    "/people-picker",
    "/page-header-and-sticky-footer",
    "/app-shell",
    "/record-comparison",
    "/unsaved-changes",
    "/change-summary",
    "/lists-and-loading",
    "/expandable-rows",
    "/inline-create",
    "/tag-editor",
    "/outline-editor",
    "/speech-separators",
    "/hidden-text-separators",
];

test.describe("accessibility: composed-page demos", () => {
    for (const route of composedPages) {
        test(route, async ({ page }) => {
            await page.goto(route);
            await expectNoViolations(page, route);
        });
    }
});
