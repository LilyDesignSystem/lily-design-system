import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// A community visit through interrupted synchronization (tasks.md P53-T3), ported from the SvelteKit reference, as in the React and HTML apps. Invented
// visits; the server is simulated.

const visit = (page: Page, n: 1 | 2) => page.locator(`[data-visit="visit-${n}"]`);

test.beforeEach(async ({ page }) => {
    await page.goto("/community-visits/");
    await expect(visit(page, 1).getByRole("button", { name: /^Send/ })).toBeEnabled();
});

test("a lost acknowledgment, going offline and retrying leave the visit unconfirmed until its own receipt", async ({
    page,
}) => {
    const v1 = visit(page, 1);
    await expect(v1).toContainText("Saved on this device, not sent");
    await page.getByLabel("When a visit arrives, the server").selectOption("lose");
    await v1.getByRole("button", { name: /^Send\b.*Visit 1, EXAMPLE, Alexandra$/ }).press("Enter");
    await expect(v1).toHaveAttribute("data-status", "sent");
    await expect(v1).toContainText("Sent, no confirmation yet");
    await expect(v1).toContainText("Not confirmed by the server");
    // Offline: the retry does not reach the server, and the visit says so.
    await page.getByLabel("Online").uncheck();
    await v1.getByRole("button", { name: /^Send again/ }).press("Enter");
    await expect(v1).toHaveAttribute("data-status", "offline");
    await expect(v1).toContainText("Not sent: no connection");
    // Back online, still losing acknowledgments: sent again, still unconfirmed, and the server keeps one copy.
    await page.getByLabel("Online").check();
    await v1.getByRole("button", { name: /^Send again/ }).press("Enter");
    await expect(v1).toHaveAttribute("data-status", "sent");
    await expect(page.locator(".community-visits-server")).toHaveText(
        "Copies held by the server: 1",
    );
    // Only its own receipt confirms it.
    await page.getByLabel("When a visit arrives, the server").selectOption("confirm");
    await v1.getByRole("button", { name: /^Send again/ }).press("Enter");
    await expect(v1).toHaveAttribute("data-status", "confirmed");
    await expect(v1).toContainText(/Confirmed by the server at 10:\d\d/);
    await expect(page.getByRole("status")).toContainText(
        "Visit 1, EXAMPLE, Alexandra confirmed by the server",
    );
    await expect(page.locator(".community-visits-server")).toHaveText(
        "Copies held by the server: 1",
    );
});

test("a late receipt for the previous visit never completes the next one", async ({ page }) => {
    await page.getByLabel("When a visit arrives, the server").selectOption("hold");
    await visit(page, 1).getByRole("button", { name: /^Send/ }).press("Enter");
    await expect(visit(page, 1)).toHaveAttribute("data-status", "sent");
    // The nurse moves on: visit 2 is recorded and sent, and its confirmation is held too.
    await visit(page, 2).getByRole("button", { name: /^Send/ }).click();
    await expect(visit(page, 2)).toHaveAttribute("data-status", "sent");
    // Both receipts arrive late, together: each completes only the visit it names.
    const deliver = page.getByRole("button", { name: /Deliver late confirmations/ });
    await expect(deliver).toHaveText("Deliver late confirmations (2)");
    await deliver.click();
    await expect(visit(page, 1)).toHaveAttribute("data-status", "confirmed");
    await expect(visit(page, 2)).toHaveAttribute("data-status", "confirmed");
    // The two receipts confirmed their own visits at their own times.
    const t1 = await visit(page, 1).locator(".community-visit-confirmed").textContent();
    const t2 = await visit(page, 2).locator(".community-visit-confirmed").textContent();
    expect(t1).not.toBe(t2);
});

test("a receipt for visit 1 alone leaves visit 2 unsent and unconfirmed", async ({ page }) => {
    await page.getByLabel("When a visit arrives, the server").selectOption("hold");
    await visit(page, 1).getByRole("button", { name: /^Send/ }).click();
    await page.getByRole("button", { name: "Deliver late confirmations (1)" }).click();
    await expect(visit(page, 1)).toHaveAttribute("data-status", "confirmed");
    await expect(visit(page, 2)).toHaveAttribute("data-status", "saved");
    await expect(visit(page, 2)).toContainText("Not confirmed by the server");
});

test("the clinic correction is shown beside the visit's value, read-only, with who wrote each", async ({
    page,
}) => {
    const table = page.getByRole("table", { name: /Blood pressure for visit 1/ });
    await expect(table.getByRole("row", { name: /Nurse K Example, on the visit/ })).toContainText(
        "148/92 mmHg",
    );
    await expect(table.getByRole("row", { name: /Dr A Example, clinic correction/ })).toContainText(
        "138/88 mmHg",
    );
    await expect(table.locator("input, select, textarea, button")).toHaveCount(0);
});

test("passes axe, and does not scroll sideways at 320px", async ({ page }) => {
    const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target[0]).join(", ")}`)).toEqual(
        [],
    );
    await page.setViewportSize({ width: 320, height: 900 });
    expect(
        await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0);
});
