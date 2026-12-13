import { expect, type Page } from "@playwright/test";

/**
 * One visit to a component's detail page: the route answers without an error, then it shows a visible, non-empty H1.
 * Each failure names the slug and says which of the two failed (tasks.md P72-T11).
 */
export async function checkComponentPage(page: Page, slug: string): Promise<void> {
    const res = await page.goto(`/components/${slug}/`);
    expect(res, `${slug}: the page gave no navigation response`).not.toBeNull();
    expect(res!.status(), `${slug}: the page answered with an HTTP error`).toBeLessThan(400);
    const h1 = page.getByRole("heading", { level: 1 }).first();
    await expect(h1, `${slug}: the page has no visible H1`).toBeVisible();
    await expect(h1, `${slug}: the page's H1 is empty`).not.toHaveText("");
}
