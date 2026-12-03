import { test, expect } from "@playwright/test";

// The file upload form: chosen files can be removed before sending, and the upload ends in an alert naming how many went.
test("files are listed, one is removed, and the upload confirms the rest", async ({ page }) => {
    await page.clock.install();
    await page.goto("/file-upload-form/");
    const form = page.getByRole("form", { name: "File upload" });
    const upload = form.getByRole("button", { name: "Upload files" });
    await expect(upload).toBeDisabled();
    await page.getByLabel("Select files").setInputFiles([
        { name: "referral.pdf", mimeType: "application/pdf", buffer: Buffer.alloc(2048) },
        { name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("hello") },
    ]);
    await expect(form.getByRole("listitem")).toHaveText([
        /referral\.pdf\s+2 KB/,
        /notes\.txt\s+5 B/,
    ]);
    await page.getByRole("button", { name: "Remove notes.txt" }).click();
    await expect(form.getByRole("listitem")).toHaveCount(1);
    await upload.click();
    await expect(page.getByRole("button", { name: "Uploading…" })).toBeDisabled();
    await page.clock.runFor(3_000);
    await expect(page.getByRole("alert")).toContainText("1 file uploaded.");
    await expect(page.getByRole("button", { name: /Remove/ })).toHaveCount(0);
});
