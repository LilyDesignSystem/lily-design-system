import { test, expect } from "@playwright/test";

// The SBAR handover rehearsal, ported from the SvelteKit reference (as in the React app) (e2e/healthcare-pages.spec.ts there). axe and the responsive
// sweep cover the page in e2e/accessibility.spec.ts and e2e/responsive.spec.ts.

test("the handover rehearsal is completed by keyboard alone, says nothing was sent, and keeps the text", async ({
    page,
    browserName,
}) => {
    await page.goto("/handover");
    const form = page.getByRole("form", { name: "SBAR handover rehearsal" });
    const fields = ["Situation", "Background", "Assessment", "Recommendation"];
    // The fields are off until the page's script runs.
    await expect(form.getByRole("textbox", { name: fields[0] })).toBeEnabled();
    await form.getByRole("textbox", { name: fields[0] }).focus();
    for (const [i, name] of fields.entries()) {
        await expect(form.getByRole("textbox", { name })).toBeFocused();
        await page.keyboard.type(`${name} text`);
        // Safari's Tab skips buttons unless Option is held, as a Safari user's keyboard does.
        await page.keyboard.press(
            i === fields.length - 1 && browserName === "webkit" ? "Alt+Tab" : "Tab",
        );
    }
    const button = page.getByRole("button", { name: "Rehearse handover" });
    await expect(button).toBeFocused();
    // Twice, as a person retrying would.
    for (let i = 0; i < 2; i++) {
        await page.keyboard.press("Enter");
        await expect(page.getByRole("status")).toContainText("Rehearsal only. Nothing was sent");
    }
    await expect(page.getByRole("status")).not.toContainText(/delivered|accepted|handover sent/i);
    await expect(form.getByRole("textbox", { name: "Situation" })).toHaveValue("Situation text");
    expect(new URL(page.url()).search).toBe("");
});

test("a handover draft stays with its patient", async ({ page }) => {
    await page.goto("/handover");
    await expect(page.getByLabel("Patient")).toBeEnabled();
    const situation = page.getByRole("textbox", { name: "Situation" });
    await situation.fill("About the first person");
    await page.getByLabel("Patient").selectOption({ index: 1 });
    await expect(situation).toHaveValue("");
    await situation.fill("About the second person");
    await page.getByLabel("Patient").selectOption({ index: 0 });
    await expect(situation).toHaveValue("About the first person");
});

test.describe("the handover before its script runs", () => {
    test.use({ javaScriptEnabled: false });
    test("cannot submit a narrative: its fields are off and have no names, and it would not use GET", async ({
        page,
    }) => {
        await page.goto("/handover");
        const form = page.locator("form[aria-label='SBAR handover rehearsal']");
        await expect(form).toHaveAttribute("method", "post");
        await expect(form.locator("fieldset")).toHaveAttribute("disabled", "");
        for (const field of await form.locator("textarea, select").all()) {
            await expect(field).toBeDisabled();
            expect(await field.getAttribute("name")).toBeNull();
        }
    });
});
