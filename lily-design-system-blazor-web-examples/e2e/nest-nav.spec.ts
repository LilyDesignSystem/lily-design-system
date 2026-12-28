import { test, expect, type Page } from "@playwright/test";

// Nest navigation in a modal drawer (tasks.md P66-T3): only the level shown can be seen and reached, focus follows the
// level, the way back returns to the button used, Escape closes the drawer from any depth, and the theme slides it.

async function openDrawer(page: Page) {
    await page.goto("/nest-nav");
    await page.waitForLoadState("networkidle");
    const opener = page.getByRole("button", { name: "All services" });
    await opener.click();
    const drawer = page.getByRole("dialog", { name: "All services" });
    return { opener, drawer, nav: drawer.getByRole("navigation", { name: "Services" }) };
}

test("levels open and close with the keyboard inside a drawer", async ({ page }) => {
    const { opener, drawer, nav } = await openDrawer(page);
    const appointments = nav.getByRole("button", { name: "Appointments", exact: true });
    await expect(appointments).toHaveAttribute("aria-expanded", "false");
    await expect(nav.getByRole("link")).toHaveText(["Urgent care"]);

    await appointments.focus();
    await page.keyboard.press("Enter");
    await expect(nav.getByRole("button", { name: "Back to all services" })).toBeFocused();
    await expect(nav.getByRole("link")).toHaveText(["All appointments"]);

    await page.keyboard.press("Tab");
    await expect(nav.getByRole("link", { name: "All appointments" })).toBeFocused();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Space");
    await expect(nav.getByRole("link")).toHaveText(["Physiotherapy", "Dietetics"]);
    await expect(nav.getByRole("button", { name: "Back to appointments" })).toBeFocused();

    await page.keyboard.press("Enter");
    await expect(nav.getByRole("button", { name: "Clinics" })).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Enter");
    await expect(appointments).toBeFocused();
    await expect(nav.getByRole("link")).toHaveText(["Urgent care"]);

    await page.keyboard.press("Enter");
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(opener).toBeFocused();

    // The path is the page's, so the drawer reopens where it was.
    await opener.click();
    await expect(nav.getByRole("link")).toHaveText(["All appointments"]);
});

test("a press made before the server has answered the last one keeps its level", async ({
    page,
}) => {
    // Once the drawer is ready, Blazor's messages to the browser arrive late, as on a slow connection.
    let delay = 0;
    await page.routeWebSocket(/_blazor/, (socket) => {
        const server = socket.connectToServer();
        server.onMessage((message) => setTimeout(() => socket.send(message), delay));
    });
    const { nav } = await openDrawer(page);
    // The script has loaded: only the top level's link shows.
    await expect(nav.getByRole("link")).toHaveText(["Urgent care"]);
    delay = 1000;
    await nav.getByRole("button", { name: "Appointments", exact: true }).press("Enter");
    // Blazor sends a path back once the browser has confirmed the render, so between 1s and 2s after the press the first
    // answer is on its way. The next press is made then.
    await page.waitForTimeout(1500);
    await nav.getByRole("button", { name: "Clinics" }).press("Enter");
    const back = nav.getByRole("button", { name: "Back to appointments" });
    await expect(back).toBeFocused();
    // Long enough for both answers to have arrived.
    await page.waitForTimeout(3000);
    await expect(nav.getByRole("link")).toHaveText(["Physiotherapy", "Dietetics"]);
    await expect(back).toBeFocused();
});

test("the theme draws the rows and slides a new level in", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const { nav } = await openDrawer(page);
    await expect(nav.locator(".nest-list").first()).toHaveCSS("list-style-type", "none");
    await expect(nav.getByRole("link", { name: "Urgent care" })).not.toHaveCSS(
        "color",
        "rgb(0, 0, 238)",
    );
    await nav.getByRole("button", { name: "Appointments", exact: true }).click();
    await expect(nav.locator(".nest-list[data-current]")).toHaveCSS(
        "animation-name",
        "lily-nest-forward",
    );
});
