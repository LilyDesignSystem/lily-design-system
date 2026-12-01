import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// The README's first-page recipe (tasks.md P57-T2, spec/lessons/dhcw-prototype-kit): an enquiry with two outcomes, each
// with a way back, from the generated site with JavaScript off.

test.use({ javaScriptEnabled: false });

for (const [link, heading, path] of [
    ["Make a new appointment", "Make a new appointment", "/appointment-enquiry/make/"],
    [
        "Change or cancel an appointment you already have",
        "Change or cancel an appointment",
        "/appointment-enquiry/change/",
    ],
] as const) {
    test(`the enquiry leads to "${heading}" and back`, async ({ page }) => {
        await page.goto("/appointment-enquiry/");
        const question = page.getByRole("heading", {
            level: 1,
            name: "Do you want to make an appointment or change one?",
        });
        await expect(question).toBeVisible();
        await page.getByRole("link", { name: link }).click();
        await expect(page).toHaveURL(new RegExp(`${path}$`));
        await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
        await page.getByRole("link", { name: "Back to your enquiry" }).click();
        await expect(page).toHaveURL(/\/appointment-enquiry\/$/);
        await expect(question).toBeVisible();
    });
}

test("the make path continues to the booking", async ({ page }) => {
    await page.goto("/appointment-enquiry/make/");
    await expect(page.getByRole("link", { name: "Book an appointment" })).toHaveAttribute(
        "href",
        "/book-an-appointment/",
    );
    const response = await page.request.get("/book-an-appointment/");
    expect(response.status()).toBeLessThan(400);
});

// axe runs in the page, so these need JavaScript; the pages themselves do not.
test.describe("axe", () => {
    test.use({ javaScriptEnabled: true });
    for (const path of [
        "/appointment-enquiry/",
        "/appointment-enquiry/make/",
        "/appointment-enquiry/change/",
    ]) {
        test(`${path} passes axe`, async ({ page }) => {
            await page.goto(path);
            const { violations } = await new AxeBuilder({ page })
                .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
                .analyze();
            expect(violations.map((v) => v.id)).toEqual([]);
        });
    }
});
