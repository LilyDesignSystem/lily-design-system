import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Popups inside a modal (tasks.md P76-T4), ported from the SvelteKit reference: in a Dialog and in a Drawer, a combobox, a dropdown menu, a popover and a
// tooltip each open inside the modal; Escape closes the popup first, leaving the modal open with focus in it, and a
// second Escape closes the modal and returns focus to its opener. The popups are usable by keyboard and pointer.

const cases = [
    { place: "dialog", opener: "Change in a dialog", modal: "dialog.dialog" },
    { place: "drawer", opener: "Change in a drawer", modal: "dialog.drawer" },
] as const;

async function openModal(page: Page, opener: string, modal: string) {
    await page.goto("/popups-in-a-modal");
    // Blazor Server: wait for the circuit before pressing anything.
    await page.locator("[data-interactive='true']").waitFor({ state: "attached" });
    // Each component imports its script modules after its first interactive render; those are network requests, so wait
    // for them before the first key.
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: opener }).click();
    const m = page.locator(modal);
    await expect(m).toHaveJSProperty("open", true);
    return m;
}

const focusInside = (page: Page, modal: string) =>
    page.evaluate((sel) => !!document.querySelector(sel)?.contains(document.activeElement), modal);

for (const { place, opener, modal } of cases) {
    test.describe(place, () => {
        test("combobox: keyboard opens and chooses; Escape closes the list, then the modal", async ({
            page,
        }) => {
            const m = await openModal(page, opener, modal);
            const input = m.getByRole("combobox", { name: "Clinic" });
            // Warm-up, as e2e/keyboard.spec.ts does: the combobox attaches its key module a few round trips after the
            // circuit starts, and a key before that does nothing. Retry the first key until it is heard.
            await expect(async () => {
                await input.focus();
                await page.keyboard.press("ArrowDown");
                await expect(input).toHaveAttribute("aria-expanded", "true", { timeout: 500 });
            }).toPass({ timeout: 30_000 });
            await expect(m.getByRole("listbox")).toBeVisible();
            await page.keyboard.press("Escape");
            await expect(input).toHaveAttribute("aria-expanded", "false");
            await expect(m).toHaveJSProperty("open", true);
            await expect(input).toBeFocused();
            await page.keyboard.press("ArrowDown");
            await page.keyboard.press("ArrowDown");
            await page.keyboard.press("Enter");
            await expect(input).toHaveValue("Hillview Surgery");
            await expect(m).toHaveJSProperty("open", true);
            await page.keyboard.press("Escape");
            await expect(m).toBeHidden();
            await expect(page.getByRole("button", { name: opener })).toBeFocused();
        });

        test("select: choosing a time keeps the modal open", async ({ page }) => {
            const m = await openModal(page, opener, modal);
            const select = m.getByRole("combobox", { name: "Time" });
            await select.focus();
            // The native picker is the browser's own and its keys vary by platform, so only the choice is driven.
            await select.selectOption("14:00");
            await expect(select).toHaveValue("14:00");
            await expect(m).toBeVisible();
            await expect(select).toBeFocused();
        });

        test("combobox: pointer chooses an option and the modal stays open", async ({ page }) => {
            const m = await openModal(page, opener, modal);
            const input = m.getByRole("combobox", { name: "Clinic" });
            await input.click();
            await input.fill("har");
            await m.getByRole("option", { name: "Harbour Clinic" }).click();
            await expect(input).toHaveValue("Harbour Clinic");
            await expect(m).toHaveJSProperty("open", true);
        });

        test("dropdown menu: opens over the modal, Escape closes it first", async ({ page }) => {
            const m = await openModal(page, opener, modal);
            const button = m.getByRole("button", { name: "More actions" });
            await button.focus();
            await page.keyboard.press("Enter");
            await expect(button).toHaveAttribute("aria-expanded", "true");
            const menu = m.getByRole("menu");
            await expect(menu).toBeVisible();
            await expect(menu.getByRole("menuitem", { name: "Add to calendar" })).toBeVisible();
            await page.keyboard.press("Escape");
            await expect(button).toHaveAttribute("aria-expanded", "false");
            await expect(m).toHaveJSProperty("open", true);
            expect(await focusInside(page, modal)).toBe(true);
            await button.click();
            await menu.getByRole("menuitem", { name: "Show directions" }).click();
            await expect(page.locator(".popups-in-a-modal-status")).toHaveText("Directions shown");
            await expect(m).toHaveJSProperty("open", true);
        });

        test("popover: opens inside the modal, Escape closes it first", async ({ page }) => {
            const m = await openModal(page, opener, modal);
            const button = m.getByRole("button", { name: "Help with times" });
            await button.click();
            const pop = m.locator(".popover");
            await expect(pop).toBeVisible();
            await expect(pop).toContainText("Morning times");
            await page.keyboard.press("Escape");
            await expect(pop).toBeHidden();
            // Blazor Server: a close is one round trip behind the key, so reopen the popover (server state) to prove the
            // server has handled the Escape, and only then check that the modal is still open.
            await button.click();
            await expect(pop).toBeVisible();
            await expect(m).toHaveJSProperty("open", true);
            expect(await focusInside(page, modal)).toBe(true);
        });

        test("tooltip: shown on focus inside the modal", async ({ page }) => {
            const m = await openModal(page, opener, modal);
            await m.getByRole("button", { name: "Save" }).focus();
            await expect(m.locator(".tooltip")).toBeVisible();
            await expect(m.getByRole("button", { name: "Save" })).toHaveAccessibleDescription(
                "Saves the new time and clinic",
            );
        });

        test("passes axe with the modal open", async ({ page }) => {
            await openModal(page, opener, modal);
            // Measured while the modal fades in, its text is still pale and fails the contrast rule: wait for the fade,
            // as the SvelteKit app does (tasks.md P96-T60). A real failure stays one when settled.
            await page.waitForFunction(() =>
                document.getAnimations().every((a) => a.playState !== "running"),
            );
            const results = await new AxeBuilder({ page })
                .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
                .analyze();
            expect(results.violations.map((v) => v.id)).toEqual([]);
        });
    });
}
