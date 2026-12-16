import { test, expect, type Page } from "@playwright/test";

// A multilingual preview inside a one-language page (tasks.md P93-T7). Each test starts in a fresh browser context, so
// neither catalogue is cached: the other language's module must not be fetched until the preview asks for it, and the
// preview must then show it, marked with its own lang, while the rest of the page stays in the session's language.

// Chunks are named by hash, so a catalogue is known by its own words: each language's module holds its invitation.
const marker = { en: "has invited you to edit", cy: "wedi eich gwahodd" } as const;

// Which catalogues the browser has fetched so far, read from every JavaScript response.
function fetched(page: Page) {
    const seen = new Set<"en" | "cy">();
    const pending: Promise<void>[] = [];
    page.on("response", (response) => {
        if (!response.url().endsWith(".js")) return;
        pending.push(
            response
                .text()
                .then((body) => {
                    for (const lang of ["en", "cy"] as const)
                        if (body.includes(marker[lang])) seen.add(lang);
                })
                .catch(() => {}),
        );
    });
    return async (lang: "en" | "cy") => {
        await Promise.all(pending);
        return seen.has(lang);
    };
}

test("a Welsh page previews the English message, loading English only when asked", async ({
    page,
}) => {
    const has = fetched(page);
    await page.goto("/multilingual-preview?lang=cy");
    await page.waitForLoadState("networkidle");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Gwahodd aelod");
    expect(await has("en")).toBe(false);

    await page.getByRole("radio", { name: "Saesneg" }).check();
    const preview = page.getByRole("region", { name: "Saesneg" });
    await expect(preview.locator("blockquote")).toHaveAttribute("lang", "en");
    await expect(preview.locator("blockquote")).toContainText(
        "has invited you to edit its roadmaps",
    );
    expect(await has("en")).toBe(true);
    // The rest of the route stays Welsh: the heading, and the copy button named in Welsh for the English message.
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Gwahodd aelod");
    await expect(preview.getByRole("button", { name: "Copïo'r neges Saesneg" })).toBeVisible();
    await expect(page.locator("div[lang='cy']").first()).toBeVisible();
});

test("an English page previews the Welsh message, loading Welsh only when asked", async ({
    page,
}) => {
    const has = fetched(page);
    await page.goto("/multilingual-preview?lang=en");
    await page.waitForLoadState("networkidle");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Invite a member");
    expect(await has("cy")).toBe(false);

    await page.getByRole("radio", { name: "Welsh" }).check();
    const preview = page.getByRole("region", { name: "Welsh" });
    await expect(preview.locator("blockquote")).toHaveAttribute("lang", "cy");
    await expect(preview.locator("blockquote")).toContainText("wedi eich gwahodd");
    expect(await has("cy")).toBe(true);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Invite a member");
    await expect(preview.getByRole("button", { name: "Copy the Welsh message" })).toBeVisible();
});

test("both languages together, the session's first, each with its own lang and its own copy button", async ({
    page,
}) => {
    await page.goto("/multilingual-preview?lang=cy");
    await page.waitForLoadState("networkidle");
    await page.getByRole("radio", { name: "Y ddwy" }).check();
    const quotes = page.locator(".multilingual-preview-message blockquote");
    await expect(quotes).toHaveCount(2);
    await expect(quotes.nth(0)).toHaveAttribute("lang", "cy");
    await expect(quotes.nth(1)).toHaveAttribute("lang", "en");
    await expect(page.getByRole("button", { name: "Copïo'r neges Cymraeg" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Copïo'r neges Saesneg" })).toBeVisible();
});

test("with no ?lang, the page is English and previews English", async ({ page }) => {
    await page.goto("/multilingual-preview");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Invite a member");
    await expect(page.locator(".multilingual-preview-message blockquote")).toHaveAttribute(
        "lang",
        "en",
    );
});
