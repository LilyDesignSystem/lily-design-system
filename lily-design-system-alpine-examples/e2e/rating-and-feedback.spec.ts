import { test, expect } from "@playwright/test";

// Rating and feedback: native radio groups named by their legends, and a thank-you giving the star rating in words.
test("a rating is chosen with the arrow keys, and the thank-you says it in words", async ({
    page,
}) => {
    await page.goto("/rating-and-feedback/");
    const stars = page.getByRole("radiogroup", { name: "Rate this product" });
    await expect(stars.getByRole("radio")).toHaveCount(5);
    await expect(
        page
            .getByRole("radiogroup", { name: "How likely are you to recommend us?" })
            .getByRole("radio"),
    ).toHaveCount(11);
    await stars.getByRole("radio", { name: "1 star" }).check();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await expect(stars.getByRole("radio", { name: "4 stars" })).toBeChecked();
    await page.getByRole("button", { name: "Submit feedback" }).click();
    await expect(page.getByRole("alert")).toContainText("Thank you");
    await expect(page.getByRole("img", { name: "Your rating: 4 of 5 stars" })).toBeVisible();
});
