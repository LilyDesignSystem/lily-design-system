import { expect, test } from "@playwright/test";

// The FAQ page (tasks.md P53-T9) renders docs/faq/index.md: every question as a heading, and its repository links, which
// are relative to docs/faq/, sent to the right file on GitHub rather than a 404 on the site.
test("the FAQ renders every question and resolves its repository links", async ({ page }) => {
    await page.goto("/faq/");
    await expect(
        page.getByRole("heading", { level: 1, name: "Frequently asked questions" }),
    ).toBeVisible();
    const questions = page.locator(".doc-render h3");
    await expect(questions).toHaveCount(26); // 14 questions, 9 troubleshooting answers and the 3 research headings
    await expect(
        page.getByRole("heading", { name: "Can I try one component without installing anything?" }),
    ).toBeVisible();
    const licence = page.locator('.doc-render a:text-is("Project licences and trademarks")');
    await expect(licence).toHaveAttribute(
        "href",
        "https://github.com/LilyDesignSystem/lily-design-system/blob/main/LICENSE.md",
    );
    const comparison = page.locator('.doc-render a:text-is("Framework comparison")');
    await expect(comparison).toHaveAttribute(
        "href",
        "https://github.com/LilyDesignSystem/lily-design-system/blob/main/docs/framework-comparison.md",
    );
    const policy = page.locator('.doc-render a:text-is("Support policy")');
    await expect(policy).toHaveAttribute("href", /MAINTAINERS\.md#support-policy$/);
    // No repository link is left relative, which on the site would be a 404.
    const relative = await page.$$eval(".doc-render a[href]", (as) =>
        as.map((a) => a.getAttribute("href")!).filter((h) => !/^(https?:|mailto:|#|\/)/.test(h)),
    );
    expect(relative).toEqual([]);
});

test("Getting started links to the FAQ", async ({ page }) => {
    await page.goto("/getting-started/");
    await page.getByRole("link", { name: "frequently asked questions" }).click();
    await expect(page).toHaveURL(/\/faq\/$/);
});

test("Help links to the FAQ, in English and in a translation", async ({ page }) => {
    await page.goto("/help/");
    await page.getByRole("link", { name: "All the frequently asked questions" }).click();
    await expect(page).toHaveURL(/\/faq\/$/);
    await page.goto("/de-001/help/");
    await expect(
        page.getByRole("link", { name: "Alle häufig gestellten Fragen (auf Englisch)" }),
    ).toHaveAttribute("href", "/faq/");
});
