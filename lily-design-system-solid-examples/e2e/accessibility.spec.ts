import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// WCAG conformance smoke check across the Solid examples app.
// See the SvelteKit examples app's accessibility.spec.ts for the rationale
// — this file mirrors that pattern for the Solid route shape.

const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

// Rules axe gets wrong on a page, each with the reason.
const falsePositives: Record<string, string[]> = {
    // An open tree branch is named by its own link (aria-labelledby), as the WAI-ARIA tree pattern asks, while its
    // text includes the pages nested inside it; axe reads that as a name that does not match the visible text.
    "/tree-nav": ["label-content-name-mismatch"],
};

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

// The clinical composed pages, whose own specs have no axe check (the civic pages' specs carry one).
const composedPages = [
    "/find-patient",
    "/patient-summary",
    "/flow-board",
    "/handover",
    "/observations-chart",
    "/results-inbox",
    "/ward-board",
    // Navigation patterns (tasks.md P70-T2).
    "/chat-interface",
    "/hidden-text-separators",
    "/rail-nav",
    "/nest-nav",
    "/tree-nav",
];

test.describe("accessibility: composed pages", () => {
    for (const path of composedPages) {
        test(path, async ({ page }) => {
            await page.goto(path);
            await expectNoViolations(page, path);
        });
    }
});
