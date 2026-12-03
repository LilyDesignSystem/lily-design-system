import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// The chat interface (tasks.md P22-T29), by keyboard alone, from the SvelteKit reference's spec. The stream runs on the server, a
// word every 120 ms, so this waits in real time where the other apps' specs drive the browser's clock. Scripted content only.

async function open(page: Page) {
    await page.goto("/chat-interface");
    const message = page.getByRole("textbox", { name: "Message" });
    await expect(message).toBeEnabled();
    return message;
}

const messages = (page: Page) =>
    page.getByRole("navigation", { name: "Conversation" }).locator(".chat-message");

test("a message sent with Enter gets a reply that streams, is busy while it moves, and settles once", async ({
    page,
}) => {
    const message = await open(page);
    await expect(messages(page)).toHaveCount(2);
    await message.focus();
    await page.keyboard.type("Is the pharmacy open?");
    await page.keyboard.press("Enter");
    await expect(messages(page)).toHaveCount(4);
    await expect(messages(page).nth(2)).toContainText("Is the pharmacy open?");
    await expect(page.getByRole("status", { name: "Reply" })).toHaveAttribute("aria-busy", "true");
    // The composer is cleared, keeps focus, and offers Stop while the reply streams.
    await expect(message).toHaveValue("");
    await expect(message).toBeFocused();
    await expect(page.getByRole("button", { name: "Stop" })).toBeVisible();
    const settled = messages(page).nth(3);
    await expect(settled).toContainText(
        "a screen reader would hear it once, when it is complete.",
        { timeout: 15_000 },
    );
    await expect(page.locator("[aria-busy='true']")).toHaveCount(0);
    await expect(settled.locator(".chat-message-stopped")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Send" })).toBeDisabled();
});

test("Stop, reached with Tab, keeps the words that arrived and says the reply was stopped", async ({
    page,
    browserName,
}) => {
    const message = await open(page);
    await message.focus();
    await page.keyboard.type("Hello");
    await page.keyboard.press("Enter");
    // Some words arrive before Stop.
    await expect(messages(page).nth(3).locator(".chat-message-text")).not.toHaveText("");
    // WebKit on macOS moves Tab past buttons unless Option is held, as Safari does by default.
    await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
    await expect(page.getByRole("button", { name: "Stop" })).toBeFocused();
    await page.keyboard.press("Enter");
    const stopped = messages(page).nth(3);
    await expect(stopped.locator(".chat-message-stopped")).toHaveText(
        "Stopped before the reply was complete.",
    );
    const kept = (await stopped.locator(".chat-message-text").textContent()) ?? "";
    expect(kept.length).toBeGreaterThan(0);
    expect(kept).not.toContain("when it is complete.");
    // Nothing more arrives after Stop.
    await page.waitForTimeout(1_000);
    await expect(stopped.locator(".chat-message-text")).toHaveText(kept);
    await expect(page.locator("[aria-busy='true']")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Send" })).toBeVisible();
});

test("Shift+Enter starts a new line and sends nothing", async ({ page }) => {
    const message = await open(page);
    await message.focus();
    await page.keyboard.type("First line");
    await page.keyboard.press("Shift+Enter");
    await page.keyboard.type("Second line");
    await expect(message).toHaveValue("First line\nSecond line");
    await expect(messages(page)).toHaveCount(2);
});

test("the failed tool call says so in words, with its input and its error", async ({ page }) => {
    await open(page);
    const call = page.locator(".tool-call");
    await expect(call).toHaveAttribute("data-status", "error");
    await expect(call.locator(".tool-call-summary")).toContainText("opening_hours");
    await expect(call.locator(".tool-call-summary")).toContainText("Failed");
    await expect(call.getByRole("alert")).toHaveText(
        "The opening-hours service did not answer within 10 seconds.",
    );
    await expect(messages(page).nth(1)).toContainText("I cannot tell you");
});

test("passes axe, during and after a reply, and does not scroll sideways at 320px", async ({
    page,
}) => {
    const message = await open(page);
    const scan = async () => {
        const { violations } = await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
            .analyze();
        expect(
            violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target[0]).join(", ")}`),
        ).toEqual([]);
    };
    await scan();
    await message.fill("Hello");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("status", { name: "Reply" })).toHaveAttribute("aria-busy", "true");
    await scan();
    await expect(page.locator("[aria-busy='true']")).toHaveCount(0, { timeout: 15_000 });
    await scan();
    await page.setViewportSize({ width: 320, height: 900 });
    expect(
        await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0);
});
