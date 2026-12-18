import { expect, test } from "@playwright/test";

// A group of parts in real engines (tasks.md P86-T6): its name and hint, the one error between its parts, and the patch.
test("a start and an end share a name and an error, and only the part that changed is patched", async ({
    page,
}) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Edit" }).focus();
    await page.keyboard.press("Enter");
    const group = page.getByRole("group", { name: "Opening hours" });
    await expect(group).toHaveAccessibleDescription("On weekdays");
    const [from, to] = [group.getByLabel("From"), group.getByLabel("To")];
    await from.fill("09:00");
    await to.fill("08:00");
    await to.press("Enter");
    await expect(from).toBeFocused();
    await expect(group.locator(".record-editor-error")).toHaveCount(1);
    for (const part of [from, to])
        await expect(part).toHaveAccessibleDescription("Gwall: Must end later");
    await to.fill("17:00");
    await to.press("Enter");
    await expect(page.locator("#log")).toHaveText('done:{"start":"09:00","end":"17:00"}');
});
