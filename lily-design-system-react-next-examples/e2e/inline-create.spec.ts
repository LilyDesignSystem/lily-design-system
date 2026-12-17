import { test, expect, type Page } from "@playwright/test";

// Ported from the SvelteKit examples app's e2e/inline-create.spec.ts (tasks.md P96-T42); the assertions are the same.
// Inline creation (tasks.md P96-T16, the Roadmaps tracker's "InlineCreateForm"): InlineEditForm with closeOnSubmit off.
// A successful addition starts a fresh draft with focus kept in the field; a refused one keeps the title and links the
// error; cancelling the full editor returns the title and focus to the inline field; Escape returns to the opener. The
// same flow adds a person to a directory.

async function open(page: Page, section: string) {
    await page.goto("/inline-create");
    await page.waitForLoadState("networkidle");
    return page.getByRole("region", { name: section });
}

test("an addition starts a fresh draft, with focus kept in the field", async ({ page }) => {
    const items = await open(page, "Roadmap items");
    await items.getByRole("button", { name: "Add an item" }).click();
    const field = items.getByRole("textbox", { name: "Item title" });
    await expect(field).toBeFocused();
    await field.fill("Video consultations");
    await field.press("Enter");
    await expect(
        items.getByRole("listitem").filter({ hasText: "Video consultations" }),
    ).toHaveCount(1);
    await expect(field).toHaveValue("");
    await expect(field).toBeFocused();
    await expect(items.getByRole("status")).toHaveText(
        "Added Video consultations. Pending until published.",
    );
    // By the Add button too: focus comes back to the field.
    await field.fill("Online repeat prescriptions");
    await items.getByRole("button", { name: "Add", exact: true }).click();
    await expect(field).toHaveValue("");
    await expect(field).toBeFocused();
});

test("a refused title stays as typed, with its error linked", async ({ page }) => {
    const items = await open(page, "Roadmap items");
    await items.getByRole("button", { name: "Add an item" }).click();
    const field = items.getByRole("textbox", { name: "Item title" });
    const long = "A".repeat(81);
    await field.fill(long);
    await field.press("Enter");
    await expect(field).toHaveValue(long);
    await expect(field).toBeFocused();
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(field).toHaveAccessibleDescription("The title must be 80 characters or fewer");
    await expect(items.getByRole("form", { name: "Add an item" })).toBeVisible();
});

test("cancelling the full editor returns the title and focus to the inline field", async ({
    page,
}) => {
    const items = await open(page, "Roadmap items");
    await items.getByRole("button", { name: "Add an item" }).click();
    const field = items.getByRole("textbox", { name: "Item title" });
    await field.fill("Video consultations");
    await items.getByRole("button", { name: "Add more details" }).click();
    const dialog = page.getByRole("dialog", { name: "New roadmap item" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("textbox", { name: "Title" })).toHaveValue("Video consultations");
    await dialog.getByRole("button", { name: "Cancel" }).click();
    await expect(dialog).toHaveCount(0);
    await expect(field).toHaveValue("Video consultations");
    await expect(field).toBeFocused();
    // Escape in the editor cancels the same way.
    await items.getByRole("button", { name: "Add more details" }).click();
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(field).toHaveValue("Video consultations");
    await expect(field).toBeFocused();
    await expect(items.getByRole("form", { name: "Add an item" })).toBeVisible();
});

test("an addition from the full editor starts a fresh draft in the inline field", async ({
    page,
}) => {
    const items = await open(page, "Roadmap items");
    await items.getByRole("button", { name: "Add an item" }).click();
    const field = items.getByRole("textbox", { name: "Item title" });
    await field.fill("Video consultations");
    await items.getByRole("button", { name: "Add more details" }).click();
    const dialog = page.getByRole("dialog", { name: "New roadmap item" });
    await dialog.getByRole("textbox", { name: "Details" }).fill("For follow-up appointments");
    await dialog.getByRole("button", { name: "Add item" }).click();
    await expect(dialog).toHaveCount(0);
    await expect(
        items.getByRole("listitem").filter({ hasText: "Video consultations" }),
    ).toHaveCount(1);
    await expect(field).toHaveValue("");
    await expect(field).toBeFocused();
});

test("Escape closes the inline form and returns focus to the opener", async ({ page }) => {
    const items = await open(page, "Roadmap items");
    await items.getByRole("button", { name: "Add an item" }).click();
    await items.getByRole("textbox", { name: "Item title" }).fill("Draft");
    await page.keyboard.press("Escape");
    await expect(items.getByRole("form")).toHaveCount(0);
    await expect(items.getByRole("button", { name: "Add an item" })).toBeFocused();
});

test("the same flow adds a person to the directory", async ({ page }) => {
    const people = await open(page, "Directory");
    await people.getByRole("button", { name: "Add a person" }).click();
    const field = people.getByRole("textbox", { name: "Name" });
    await field.fill("Rhys Price");
    await people.getByRole("button", { name: "Add role and contact" }).click();
    const dialog = page.getByRole("dialog", { name: "New directory entry" });
    await dialog.getByRole("button", { name: "Cancel" }).click();
    await expect(field).toHaveValue("Rhys Price");
    await expect(field).toBeFocused();
    await field.press("Enter");
    await expect(people.getByRole("listitem").filter({ hasText: "Rhys Price" })).toHaveCount(1);
    await expect(field).toHaveValue("");
    await expect(field).toBeFocused();
});
