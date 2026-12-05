import { test, expect } from "@playwright/test";

// The page nested its file input inside FileUpload, which renders no content, so no chosen file was ever listed (P65-T25).
test("a chosen file is listed", async ({ page }) => {
    await page.goto("/file-upload-form");
    await page.waitForLoadState("networkidle");
    const chooser = page.waitForEvent("filechooser");
    await page.getByRole("button", { name: "Choose files to upload" }).click();
    await (
        await chooser
    ).setFiles({ name: "referral.txt", mimeType: "text/plain", buffer: Buffer.from("x") });
    await expect(page.getByRole("listitem").filter({ hasText: "referral.txt" })).toBeVisible();
});

test("each task says its priority", async ({ page }) => {
    await page.goto("/task-management");
    await expect(page.locator(".task-list-item").first()).toContainText(/\((high|medium|low)\)/);
});
