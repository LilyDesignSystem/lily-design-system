import { expect, test } from "@playwright/test";

// Framework pages (bin/generate-framework-docs): /{framework}/components/ and /{framework}/components/{slug}/.

test("a framework's index lists its components as cards that link to its own pages", async ({
    page,
}) => {
    await page.goto("/svelte/components/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Svelte components");
    await expect(page.getByText("@lilydesignsystem/svelte-headless").first()).toBeVisible();
    const cards = page.locator(".component-card");
    expect(await cards.count()).toBeGreaterThan(600);
    const alert = page.getByRole("link", { name: "Alert", exact: true });
    await expect(alert).toHaveAttribute("href", "/svelte/components/alert/");

    // The search narrows the cards.
    await page.getByLabel("Search Svelte components").fill("alert-dialog");
    await expect(cards).toHaveCount(1);

    // The frameworks nav marks this framework and leads to the others.
    const nav = page.getByRole("navigation", { name: "Frameworks" });
    await expect(nav.getByRole("link", { name: "Svelte", exact: true })).toHaveAttribute(
        "aria-current",
        "page",
    );
    await nav.getByRole("link", { name: "React", exact: true }).click();
    await expect(page).toHaveURL(/\/react\/components\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("React components");
});

test("a component's page shows that framework's import, its own documentation and its source", async ({
    page,
}) => {
    await page.goto("/react/components/alert/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Alert");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("for React");
    await expect(page.getByLabel("Import statement")).toHaveText(
        'import { Alert } from "@lilydesignsystem/react-headless";',
    );
    // React's own page for the component, with its props in React's terms.
    await expect(page.getByRole("heading", { name: "Props" })).toBeVisible();
    await expect(page.locator(".framework-component-doc")).toContainText("ReactNode");
    await expect(page.getByRole("link", { name: "Implementation" })).toHaveAttribute(
        "href",
        /lily-design-system-react-headless\/components\/Alert\.tsx$/,
    );
    await expect(page.getByRole("link", { name: "alert", exact: true })).toHaveAttribute(
        "href",
        "/components/alert/",
    );

    // The same component in another framework is one link away.
    await page
        .getByRole("navigation", { name: "Alert in other frameworks" })
        .getByRole("link", { name: "Svelte", exact: true })
        .click();
    await expect(page).toHaveURL(/\/svelte\/components\/alert\/$/);
    await expect(page.getByLabel("Import statement")).toHaveText(
        'import { Alert } from "@lilydesignsystem/svelte-headless";',
    );
});

test("each framework says how it is used: markup to copy, a macro, an element, a namespace", async ({
    page,
}) => {
    await page.goto("/html/components/alert/");
    await expect(page.getByLabel("Snippet path")).toHaveText(
        "node_modules/@lilydesignsystem/html-headless/components/alert.html",
    );
    // The component's own page shows the markup; without one, a source block does.
    await expect(page.locator("h2:text-is('Markup') ~ pre").first()).toContainText(
        'class="alert"',
    );

    await page.goto("/nunjucks/components/alert/");
    await expect(page.getByLabel("Import statement")).toHaveText(
        '{% from "components/alert/macro.njk" import alert %}',
    );

    await page.goto("/web-components/components/alert/");
    await expect(page.getByText("<lily-alert>").first()).toBeVisible();

    await page.goto("/blazor/components/alert/");
    await expect(page.getByLabel("Install command")).toHaveText(
        "dotnet add package LilyDesignSystem.Blazor.Headless",
    );
    await expect(page.getByLabel("Import statement")).toHaveText(
        "@using LilyBlazorHeadless.Components",
    );

    // A national identifier comes from the add-on package.
    await page.goto("/svelte/components/alba-community-health-index-input/");
    await expect(page.getByLabel("Import statement")).toContainText(
        "@lilydesignsystem/svelte-headless-identifiers",
    );
});

test("a framework has no page for a component it leaves out, and no page for an unknown framework", async ({
    page,
    request,
}) => {
    // Web Components leaves out the table parts.
    expect((await request.get("/web-components/components/table-row/")).status()).toBe(404);
    expect((await request.get("/svelte/components/table-row/")).status()).toBe(200);
    expect((await request.get("/cobol/components/")).status()).toBe(404);

    await page.goto("/web-components/components/");
    await expect(page.getByText(/leaves out \d+ catalog components/)).toBeVisible();
    // The catalog page links only to the frameworks that have the component.
    await page.goto("/components/table-row/");
    const nav = page.getByRole("navigation", { name: "table-row in your framework" });
    await expect(nav.getByRole("link", { name: "Svelte", exact: true })).toHaveAttribute(
        "href",
        "/svelte/components/table-row/",
    );
    await expect(nav.getByRole("link", { name: "Web Components" })).toHaveCount(0);
});

test("the framework pages reflow at 320px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    for (const path of [
        "/vue/components/",
        "/vue/components/data-table/",
        "/solid/components/alert/",
    ]) {
        await page.goto(path);
        expect(
            await page.evaluate(() => document.documentElement.scrollWidth),
            path,
        ).toBeLessThanOrEqual(320);
    }
});
