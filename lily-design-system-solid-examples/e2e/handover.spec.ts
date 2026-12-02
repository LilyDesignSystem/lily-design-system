import { test, expect } from "@playwright/test";

// The SBAR handover rehearsal, ported from the SvelteKit reference (e2e/healthcare-pages.spec.ts there), as in the React app. axe and the responsive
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

// This app renders in the browser only: without JavaScript there is no form at all, so nothing can be submitted or put in the
// URL. (The server-rendered apps instead check that their form is switched off and its fields have no names.)
test.describe("the handover without JavaScript", () => {
    test.use({ javaScriptEnabled: false });
    test("has no form to submit a narrative from", async ({ page }) => {
        await page.goto("/handover");
        await expect(page.locator("form, textarea, select")).toHaveCount(0);
    });
});
