// Every component page through axe: WCAG 2.2 A and AA rules, in <main> (tasks.md P25-T10).
//
// axe-sweep.allow.json holds known failures as "slug rule" with a reason. A new failure fails, and so does a listed one that
// is fixed, so the list can only shrink. Colour contrast has its own tests, in wcag-contrast-sweep.spec.ts. Closed popups hide
// their ARIA from axe, so each page's popovers, dialogs, details and hidden panels are forced open and scanned again.
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { allow, batches, BATCHES, slugs, SWEEP_TIMEOUT } from "./sweep-batches";

const slugOf = (key: string) => key.split(" ")[0];

// Force every popover, dialog, details, hidden panel and collapsed control inside <main> open; returns how many it opened.
function openEverything(): number {
    let count = 0;
    const main = document.querySelector("main")!;
    for (const el of main.querySelectorAll<HTMLElement>("[popover]")) {
        try {
            el.showPopover();
            count += 1;
        } catch {
            // Already open.
        }
    }
    for (const el of main.querySelectorAll("dialog:not([open]), details:not([open])")) {
        el.setAttribute("open", "");
        count += 1;
    }
    for (const el of main.querySelectorAll<HTMLElement>("[hidden]")) {
        el.hidden = false;
        count += 1;
    }
    for (const el of main.querySelectorAll('[aria-expanded="false"]')) {
        el.setAttribute("aria-expanded", "true");
        count += 1;
    }
    return count;
}

// One pass for both states (tasks.md P72-T12): each page is loaded once and run through axe closed; then its widgets are
// forced open, and axe runs again only when that changed something. A page with nothing to open would give the same result
// twice, so its closed result stands for the open state.
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

batches.forEach((batch, b) => {
    test(`no component page fails a WCAG A or AA rule, closed or open: batch ${b + 1} of ${BATCHES}`, async ({
        page,
    }) => {
        test.setTimeout(SWEEP_TIMEOUT);
        test.info().annotations.push({ type: "slugs", description: batch.join(" ") });
        const inBatch = new Set(batch);
        const closed: string[] = [];
        const open: string[] = [];
        for (const slug of batch) {
            await page.goto(`/components/${slug}/`);
            const scan = async () =>
                (
                    await new AxeBuilder({ page })
                        .include("main")
                        .withTags(WCAG_TAGS)
                        .disableRules(["color-contrast"])
                        .analyze()
                ).violations;
            const before = await scan();
            for (const violation of before) closed.push(`${slug} ${violation.id}`);
            const count = await page.evaluate(openEverything);
            const after = count > 0 ? await scan() : before;
            for (const violation of after) open.push(`${slug} ${violation.id} open`);
        }
        expect
            .soft(
                closed.filter((key) => !allow[key]),
                "new axe failures",
            )
            .toEqual([]);
        expect
            .soft(
                Object.keys(allow).filter(
                    (key) =>
                        inBatch.has(slugOf(key)) &&
                        !key.endsWith(" open") &&
                        !key.endsWith(" contrast") &&
                        !closed.includes(key),
                ),
                "fixed: remove from axe-sweep.allow.json",
            )
            .toEqual([]);
        expect
            .soft(
                open.filter((key) => !allow[key]),
                "new axe failures on an open widget",
            )
            .toEqual([]);
    });
});

// The guard that the opener still finds widgets is over the whole catalog, not per batch: a batch may hold nothing to open.
// It loads each page and counts, without axe.
test("the sweep's opener finds widgets to open across the catalog", async ({ page }) => {
    test.setTimeout(SWEEP_TIMEOUT);
    let opened = 0;
    for (const slug of slugs) {
        await page.goto(`/components/${slug}/`);
        opened += await page.evaluate(openEverything);
    }
    expect(opened, "the sweep opened something").toBeGreaterThan(50);
});

// The colour-contrast batches are in wcag-contrast-sweep.spec.ts (tasks.md P72-T16).
