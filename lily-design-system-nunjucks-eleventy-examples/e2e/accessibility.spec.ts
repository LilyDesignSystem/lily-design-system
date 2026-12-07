import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// WCAG conformance smoke check across the Nunjucks + Eleventy examples app.
// Static-site routes use trailing slashes (/components/{slug}/).

const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

// Rules axe gets wrong on one page, each with its reason.
// /tree-nav/: an open branch is a treeitem named by its own link (aria-labelledby), as it should be; axe counts the
// pages nested inside it as its visible text and reports label-content-name-mismatch (WCAG 2.5.3). The nested pages
// are their own treeitems with their own names, as in the WAI-ARIA tree pattern.
const falsePositives: Record<string, string[]> = { "/tree-nav/": ["label-content-name-mismatch"] };

// base.njk injects the managed theme <link> from a pre-paint <script> so it
// can read the persisted theme slug before first paint, which means the
// stylesheet itself finishes loading asynchronously, after `page.goto()`
// resolves. Scanning before it applies catches picker glyphs still in their
// pre-theme state (e.g. white text with no themed button background yet),
// an intermittent false failure unrelated to page content. Wait for the
// managed link's sheet to have rules before running axe.
async function waitForTheme(page: import("@playwright/test").Page) {
    await page.waitForFunction(() => {
        const link = document.querySelector(
            "link[data-lily-theme-picker]",
        ) as HTMLLinkElement | null;
        if (!link) return false;
        try {
            return !!(link.sheet && link.sheet.cssRules && link.sheet.cssRules.length > 0);
        } catch {
            return true;
        }
    });
    // The sheet existing doesn't guarantee the browser has finished style
    // recalc/layout for it yet; give it two frames to settle.
    await page.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
    );
}

async function expectNoViolations(page: import("@playwright/test").Page, label: string) {
    await waitForTheme(page);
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

    test("catalog /components/", async ({ page }) => {
        await page.goto("/components/");
        await expectNoViolations(page, "/components/");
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
        test(`/components/${slug}/`, async ({ page }) => {
            const res = await page.goto(`/components/${slug}/`);
            if (res && res.status() === 404) {
                test.skip(true, `Component page not built: ${slug}`);
            }
            await expectNoViolations(page, `/components/${slug}/`);
        });
    }
});

// Plan P6-T1: parity backfill. These 12 routes exist in all seven
// example apps (AGENTS/examples.md); this app had none until now.
const composedPages = [
    "contact-form",
    "dashboard",
    "dialog-flow",
    "nest-nav",
    "file-upload-form",
    "navigation-and-menus",
    "page-layout",
    "rating-and-feedback",
    "search-and-filter",
    "settings-page",
    "tabbed-interface",
    "task-management",
    "timeline-and-cards",
    // Plan P6-T3: the "book an appointment" flagship composed-page pattern.
    // See e2e/book-an-appointment.spec.ts for the dedicated per-step sweep.
    "book-an-appointment",
    // Plan P6-T4: the RTL demo route. See e2e/rtl-demo.spec.ts for the
    // dedicated dir="rtl" / logical-property sweep.
    "rtl-demo",
    // The composed pages ported from the SvelteKit app (tasks.md P53, P54, P59, P61).
    "funding",
    "chat-interface",
    "election-information",
    "handover",
    "registration",
    "volunteering",
    "referral-pathway",
    "booking-change",
    "fieldwork",
    "community-visits",
    "immunization-coverage",
    "report-a-streetlight",
    "ward-board",
    "flow-board",
    "results-inbox",
    "observations-chart",
    "find-patient",
    "patient-summary",
    // Navigation examples (tasks.md P70-T2).
    "rail-nav",
    "tree-nav",
];

test.describe("accessibility: composed-page demos", () => {
    for (const route of composedPages) {
        test(`/${route}/`, async ({ page }) => {
            const res = await page.goto(`/${route}/`);
            if (res && res.status() === 404) {
                test.skip(true, `Composed page not built: ${route}`);
            }
            await expectNoViolations(page, `/${route}/`);
        });
    }
});
