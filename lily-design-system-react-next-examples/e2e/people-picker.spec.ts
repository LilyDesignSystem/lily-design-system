import { test, expect, type Page } from "@playwright/test";

// Ported from the SvelteKit examples app's e2e/people-picker.spec.ts (tasks.md P96-T42); the assertions are the same.
// A people picker (tasks.md P96-T17, the Roadmaps tracker's "Finding and assigning records"): a native select for a short
// list, a combobox for a long one; the value is an opaque id; two people with the same name are two choices a screen
// reader can tell apart; a failed assignment keeps the choice and reports the page's own error.

async function open(page: Page) {
    await page.goto("/people-picker");
    await page.waitForLoadState("networkidle");
}

const chosenId = (page: Page) => page.locator(".people-picker-value");

test("in the select, the two Sam Joneses are two named choices with their own ids", async ({
    page,
}) => {
    await open(page);
    const select = page.getByRole("combobox", { name: "Roadmap lead" });
    await expect(select).toHaveJSProperty("tagName", "SELECT");
    const names = await select
        .locator("option")
        .evaluateAll((options) => options.map((o) => o.textContent?.trim()));
    const sams = names.filter((n) => n?.startsWith("Sam Jones"));
    expect(sams).toEqual([
        "Sam Jones, Cardiff, product owner",
        "Sam Jones, Swansea, service designer",
    ]);
    await select.selectOption({ label: "Sam Jones, Swansea, service designer" });
    await expect(chosenId(page)).toHaveAttribute("data-value", "p-7756");
    await select.selectOption({ label: "Sam Jones, Cardiff, product owner" });
    await expect(chosenId(page)).toHaveAttribute("data-value", "p-2210");
});

test("in the combobox, the two Sam Joneses are two named options, and choosing shows the name, not the id", async ({
    page,
}) => {
    await open(page);
    await page.getByRole("checkbox", { name: "Show everyone in the organisation" }).check();
    const input = page.getByRole("combobox", { name: "Roadmap lead" });
    await expect(input).toHaveJSProperty("tagName", "INPUT");
    await input.fill("sam");
    await expect(page.getByRole("option")).toHaveCount(2);
    await expect(
        page.getByRole("option", { name: "Sam Jones, Cardiff, product owner" }),
    ).toBeVisible();
    await page.getByRole("option", { name: "Sam Jones, Swansea, service designer" }).click();
    await expect(input).toHaveValue("Sam Jones, Swansea, service designer");
    await expect(chosenId(page)).toHaveAttribute("data-value", "p-7756");
    // The keyboard chooses the other one.
    await input.fill("sam jones, c");
    await input.press("ArrowDown");
    await input.press("Enter");
    await expect(input).toHaveValue("Sam Jones, Cardiff, product owner");
    await expect(chosenId(page)).toHaveAttribute("data-value", "p-2210");
});

test("a change to the choices keeps the chosen person", async ({ page }) => {
    await open(page);
    await page.getByRole("combobox", { name: "Roadmap lead" }).selectOption("p-7756");
    await page.getByRole("checkbox", { name: "Show everyone in the organisation" }).check();
    const input = page.getByRole("combobox", { name: "Roadmap lead" });
    await expect(input).toHaveValue("Sam Jones, Swansea, service designer");
    await expect(chosenId(page)).toHaveAttribute("data-value", "p-7756");
});

for (const everyone of [false, true]) {
    test(`a failed assignment keeps the choice and links the page's error (${everyone ? "combobox" : "select"})`, async ({
        page,
    }) => {
        await open(page);
        if (everyone) {
            await page.getByRole("checkbox", { name: "Show everyone in the organisation" }).check();
            const input = page.getByRole("combobox", { name: "Roadmap lead" });
            await input.fill("sam jones, s");
            await page
                .getByRole("option", { name: "Sam Jones, Swansea, service designer" })
                .click();
        } else {
            await page.getByRole("combobox", { name: "Roadmap lead" }).selectOption("p-7756");
        }
        await page.getByRole("checkbox", { name: "Make the next assignment fail" }).check();
        await page.getByRole("button", { name: "Assign lead" }).click();
        const message =
            "Sam Jones, Swansea, service designer could not be made the lead. Try again.";
        await expect(page.getByRole("status").filter({ hasText: message })).toBeVisible();
        const control = page.getByRole("combobox", { name: "Roadmap lead" });
        await expect(control).toHaveAttribute("aria-invalid", "true");
        await expect(control).toHaveAccessibleDescription(new RegExp(`Error: ${message}`));
        await expect(chosenId(page)).toHaveAttribute("data-value", "p-7756");
        // Retry succeeds and clears the error.
        await page.getByRole("checkbox", { name: "Make the next assignment fail" }).uncheck();
        await page.getByRole("button", { name: "Assign lead" }).click();
        await expect(
            page.getByRole("status").filter({ hasText: "is now the lead." }),
        ).toBeVisible();
        await expect(control).not.toHaveAttribute("aria-invalid", "true");
    });
}
