import { test, expect } from "@playwright/test";

// The page layout: a breadcrumb trail whose last item is the current page, and a labelled side navigation.
test("the breadcrumb marks the current page, and the side navigation is labelled", async ({
    page,
}) => {
    await page.goto("/page-layout/");
    const crumbs = page.getByRole("navigation", { name: "Breadcrumb" });
    await expect(crumbs.getByRole("listitem")).toHaveCount(3);
    await expect(crumbs.locator("[aria-current=page]")).toHaveText("Widget Pro");
    await expect(
        page.getByRole("complementary", { name: "Side navigation" }).getByRole("link"),
    ).toHaveText(["Overview", "Features", "Pricing", "Reviews"]);
});
