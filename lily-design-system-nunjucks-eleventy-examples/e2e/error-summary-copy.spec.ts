import { test, expect } from "@playwright/test";

// P58-T1 (spec/lessons/dhcw-design-system): the error summary as a contributor copies it. The page's Usage block is the
// Nunjucks package's own runnable macro call (rendered and checked by usage.test.js), not another framework's tags, and
// the "With its fields" example works with JavaScript off: its heading names the alert and each link reaches its field.

test.use({ javaScriptEnabled: false });

test("the Usage block is Nunjucks that calls the macro, with the fields its links go to", async ({
    page,
}) => {
    await page.goto("/components/error-summary/");
    const usage = page
        .getByRole("heading", { name: "Usage", level: 2 })
        .locator("xpath=following-sibling::pre[1]");
    await expect(usage).toContainText("import errorSummary");
    await expect(usage).toContainText('{ text: "Enter your full name", href: "#full-name" }');
    await expect(usage).toContainText('<input id="full-name"');
    await expect(usage).not.toContainText("<ErrorSummary");
});

test("the example with fields names its alert and each link reaches its field", async ({
    page,
}) => {
    await page.goto("/components/error-summary/");
    const summary = page.getByRole("alert", { name: "There is a problem with your details" });
    await expect(summary).toBeVisible();
    const links = summary.getByRole("link");
    await expect(links).toHaveCount(2);
    for (const [name, id, label] of [
        ["Enter your full name", "full-name", "Full name"],
        ["Enter your date of birth, for example 27 3 2007", "date-of-birth", "Date of birth"],
    ]) {
        await summary.getByRole("link", { name }).click();
        await expect(page).toHaveURL(new RegExp(`#${id}$`));
        const target = page.locator(":target");
        await expect(target).toHaveAttribute("id", id);
        await expect(page.getByLabel(label)).toHaveAttribute("id", id);
        await expect(page.getByLabel(label)).toHaveAccessibleDescription(name);
    }
});
