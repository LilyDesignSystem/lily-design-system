// Every component page through axe's colour-contrast rule, in the default and dark themes, with transitions off because a
// colour caught mid-transition is a false failure (P25-T9). The other WCAG rules are in axe-sweep.spec.ts.
//
// A file of its own, named to sort late (tasks.md P72-T16): Playwright's --shard cuts the ordered test list into contiguous
// halves, and Chromium's specs come first in alphabetical order, so axe-sweep.spec.ts falls in the first shard and this one in
// the second, and each CI runner gets one of the two sweeps.
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { allow, batches, BATCHES, SWEEP_TIMEOUT } from "./sweep-batches";

for (const theme of ["default", "dark"]) {
    batches.forEach((batch, b) => {
        test(`no component page fails colour contrast in the ${theme} theme: batch ${b + 1} of ${BATCHES}`, async ({
            page,
        }) => {
            test.setTimeout(SWEEP_TIMEOUT);
            test.info().annotations.push({ type: "slugs", description: batch.join(" ") });
            const found: string[] = [];
            for (const slug of batch) {
                await page.goto(`/components/${slug}/`);
                await page.addStyleTag({
                    content:
                        "*, *::before, *::after { transition: none !important; animation: none !important; }",
                });
                if (theme === "dark") {
                    await page.evaluate(
                        () =>
                            new Promise<void>((done) => {
                                const link = document.querySelector<HTMLLinkElement>(
                                    'link[data-lily-theme-picker="theme"]',
                                )!;
                                document.documentElement.setAttribute("data-theme", "dark");
                                link.onload = () => done();
                                link.href = "/themes/dark.css";
                            }),
                    );
                }
                const { violations } = await new AxeBuilder({ page })
                    .include("main")
                    .withRules(["color-contrast"])
                    .analyze();
                if (violations.length) found.push(`${slug} ${theme} contrast`);
            }
            expect(
                found.filter((key) => !allow[key]),
                "new contrast failures",
            ).toEqual([]);
        });
    });
}
