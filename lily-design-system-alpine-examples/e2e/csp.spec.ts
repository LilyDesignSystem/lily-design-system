import { existsSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

// Lily's snippets under a policy without 'unsafe-eval', on Alpine's build for such policies, `@alpinejs/csp`
// (tasks.md P108-T4). The standard build turns each expression into code, which the policy stops. Each page is opened twice,
// with the standard build and no policy, then with the other build under the policy, and must come out the same.
// Styles are left out of the policy: docs/content-security-policy.md covers the `style` attribute.
const POLICY = "script-src 'self'; object-src 'none'; base-uri 'self'";

type Outcome = { demo: string; problems: string[] };

async function open(
    page: Page,
    path: string,
    strict: boolean,
    build = "app-csp.js",
): Promise<Outcome> {
    const problems: string[] = [];
    const note = (text: string) => problems.push(text.split("\n")[0]);
    page.on("pageerror", (error) => note(String(error)));
    page.on("console", (message) => {
        if (["error", "warning"].includes(message.type())) note(message.text());
    });
    if (strict) {
        await page.route(/\/assets\/app\.js$/, async (route) =>
            route.fulfill({
                response: await route.fetch({
                    url: route.request().url().replace("app.js", build),
                }),
            }),
        );
        await page.route(/\/(\?.*)?$/, async (route) => {
            const response = await route.fetch();
            await route.fulfill({
                response,
                headers: { ...response.headers(), "content-security-policy": POLICY },
            });
        });
    }
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const demo = await page.locator("main").innerHTML();
    await page.unrouteAll();
    return { demo, problems };
}

const slugs = readFileSync("../components.tsv", "utf8")
    .split("\n")
    .filter(Boolean)
    .map((line) => line.split("\t")[0]);
const usesAlpine = (slug: string) => {
    const file = `../lily-design-system-alpine-headless/components/${slug}.html`;
    return existsSync(file) && /\sx-[a-z]/.test(readFileSync(file, "utf8"));
};

for (const path of [
    ...slugs.filter(usesAlpine).map((s) => `/components/${s}/`),
    ...["data-grid", "kanban-board", "calendar", "gantt-chart"].map((s) => `/helpers/${s}/`),
]) {
    test(`${path} works without 'unsafe-eval'`, async ({ page }) => {
        const standard = await open(page, path, false);
        const strict = await open(page, path, true);
        expect(strict.problems).toEqual([]);
        expect(strict.demo).toBe(standard.demo);
    });
}

test("the policy is really applied: the standard build cannot run under it", async ({ page }) => {
    const { problems } = await open(page, "/components/wheel-picker/", true, "app.js");
    expect(problems.join("\n")).toContain("unsafe-eval");
});

test("the controls work under the policy", async ({ page }) => {
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(String(error)));
    page.on("console", (message) => {
        if (["error", "warning"].includes(message.type())) problems.push(message.text());
    });

    await open(page, "/components/range-fieldset/", true);
    const lower = page.locator("#demo .range-fieldset-minimum");
    await lower.fill("95");
    await expect(lower).toHaveValue("80");

    await open(page, "/components/wheel-picker/", true);
    const options = page.locator("#demo [role=option]");
    await page.locator("#demo .wheel-picker-list").focus();
    await page.keyboard.press("End");
    await expect(options.last()).toHaveAttribute("aria-selected", "true");
    await expect(options.first()).toHaveAttribute("aria-selected", "false");

    await open(page, "/helpers/data-grid/", true);
    await page.getByRole("button", { name: "Sort by Name" }).click();
    await expect(page.locator("#demo th[aria-sort]").first()).toHaveAttribute(
        "aria-sort",
        "ascending",
    );
    await page.locator("#demo tbody input[type=checkbox]").first().check();
    const all = page.locator("#demo thead input[type=checkbox]");
    expect(await all.evaluate((box: HTMLInputElement) => box.indeterminate)).toBe(true);
    await page.getByRole("checkbox", { name: "Show Role" }).uncheck();
    await expect(page.getByRole("columnheader", { name: "Sort by Role" })).toHaveCount(0);
    await page.locator("#demo .data-grid-search").fill("zzz");
    await expect(page.locator("#demo .data-grid-empty")).toBeVisible();

    await open(page, "/helpers/kanban-board/", true);
    const card = page.locator("#demo .kanban-card").first();
    const title = await card.locator(".kanban-card-title").innerText();
    await card.locator(".kanban-move-button").click();
    await expect(page.locator("#demo td:focus")).toHaveCount(1);
    const target = page.locator("#demo .kanban-move-option").first();
    await target.click();
    await expect(page.locator("#demo .kanban-move-menu")).toHaveCount(0);
    await expect(page.locator("#demo .kanban-board-status")).toContainText(title);

    await open(page, "/helpers/calendar/", true);
    await page.locator("#demo .calendar-view-week").click();
    await expect(page.locator("#demo .calendar-view-week")).toHaveAttribute("aria-pressed", "true");
    await page
        .locator("#demo [role=gridcell]")
        .first()
        .click({ position: { x: 4, y: 4 } });
    await expect(page.locator("#demo [role=gridcell]").first()).toHaveAttribute(
        "aria-selected",
        "true",
    );

    expect(problems).toEqual([]);
});
