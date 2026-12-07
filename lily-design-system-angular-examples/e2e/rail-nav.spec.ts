import AxeBuilder from "@axe-core/playwright";
import { test, expect, type Page } from "@playwright/test";

// The whole trip (tasks.md P67-T5, P70-T2): one destination list as an expanded sidebar, folded to icons, searched, and on a
// narrow screen inside a drawer. Names, revealed labels and focus are rail-nav's and rail-link's.

const NAMES = ["Roadmaps", "Releases", "Feedback", "Team settings"];
const WIDE = { width: 1280, height: 800 };
const NARROW = { width: 320, height: 640 };

async function open(page: Page, size = WIDE) {
    await page.setViewportSize(size);
    await page.goto("/rail-nav");
    await page.waitForLoadState("networkidle");
}

const rail = (page: Page) => page.locator(".rail-demo-sidebar").getByRole("navigation");

// WebKit moves Tab between links only with Option held.
const tabKey = (browserName: string, back = false) =>
    `${browserName === "webkit" ? "Alt+" : ""}${back ? "Shift+" : ""}Tab`;

const tip = (page: Page, text: string) =>
    page.locator(".rail-demo-sidebar .rail-link-tooltip", { hasText: text });

async function fold(page: Page) {
    // A press before the prerendered page hydrates can be lost: press until the rail folds (it never unfolds by itself).
    await expect(async () => {
        if ((await rail(page).getAttribute("data-state")) === "expanded") {
            await rail(page).getByRole("button", { name: "Collapse navigation" }).focus();
            await page.keyboard.press("Enter");
        }
        await expect(rail(page)).toHaveAttribute("data-state", "compact", { timeout: 500 });
    }).toPass();
    return rail(page).getByRole("button", { name: "Expand navigation" });
}

async function expectNoViolations(page: Page) {
    await page.waitForFunction(() =>
        document.getAnimations().every((a) => a.playState !== "running"),
    );
    const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
}

test("expanded, each link shows its label beside its icon", async ({ page }) => {
    await open(page);
    await expect(rail(page)).toHaveAttribute("data-state", "expanded");
    await expect(page.getByRole("button", { name: "Menu" })).toBeHidden();
    for (const name of NAMES) {
        const link = rail(page).getByRole("link", { name, exact: true });
        const label = link.locator(".rail-link-label");
        const icon = link.locator(".rail-link-icon");
        const [l, i] = [(await label.boundingBox())!, (await icon.boundingBox())!];
        expect(l.width).toBeGreaterThan(20);
        expect(l.x).toBeGreaterThanOrEqual(i.x + i.width);
        await link.hover();
        await expect(tip(page, name)).toBeHidden();
    }
    await expect(rail(page).getByRole("link", { name: "Roadmaps" })).toHaveAttribute(
        "aria-current",
        "page",
    );
    await expectNoViolations(page);
});

test("folded from the keyboard: focus stays, names stay, labels reveal and Escape hides them", async ({
    page,
    browserName,
}) => {
    await open(page);
    const before = (await rail(page).boundingBox())!.width;
    const unfold = await fold(page);
    await expect(unfold).toBeFocused();
    await expect(rail(page)).toHaveAttribute("data-state", "compact");
    await expect.poll(async () => (await rail(page).boundingBox())!.width).toBeLessThan(before / 2);

    // Let the width transition finish before measuring.
    await page.waitForFunction(() =>
        document.getAnimations().every((a) => a.playState !== "running"),
    );

    for (const name of NAMES) {
        const link = rail(page).getByRole("link", { name, exact: true });
        await expect(link).toBeVisible();
        expect((await link.locator(".rail-link-label").boundingBox())!.width).toBeLessThanOrEqual(
            1,
        );
        // The icon is centred in the folded rail: an app rule for list links once made the row an inline block.
        const [n, i] = [
            (await rail(page).boundingBox())!,
            (await link.locator(".rail-link-icon").boundingBox())!,
        ];
        expect(Math.abs(i.x + i.width / 2 - (n.x + n.width / 2))).toBeLessThan(4);
    }

    // Tab to the first link: the fold button, then the search button, then the links.
    await page.keyboard.press(tabKey(browserName));
    await page.keyboard.press(tabKey(browserName));
    const first = rail(page).getByRole("link", { name: "Roadmaps" });
    await expect(first).toBeFocused();
    await expect(tip(page, "Roadmaps")).toBeVisible();

    // The label sits beside its icon, level with it.
    const [l, t] = [(await first.boundingBox())!, (await tip(page, "Roadmaps").boundingBox())!];
    expect(t.x).toBeGreaterThanOrEqual(l.x + l.width - 1);
    expect(Math.abs(t.y + t.height / 2 - (l.y + l.height / 2))).toBeLessThan(4);
    await expectNoViolations(page);

    await page.keyboard.press("Escape");
    await expect(tip(page, "Roadmaps")).toBeHidden();
    await expect(first).toBeFocused();
});

test("folded, the pointer reveals a label and may move onto it", async ({ page }) => {
    await open(page);
    await fold(page);
    await page.mouse.move(900, 700);
    await rail(page).getByRole("link", { name: "Releases" }).hover();
    await expect(tip(page, "Releases")).toBeVisible();
    await tip(page, "Releases").hover();
    await page.waitForTimeout(300); // longer than the leave delay
    await expect(tip(page, "Releases")).toBeVisible();
    await page.mouse.move(900, 700);
    await expect(tip(page, "Releases")).toBeHidden();
});

test("a folded link is still a native link: a modified click opens a new tab", async ({
    page,
    context,
    browserName,
}) => {
    test.skip(browserName !== "chromium", "headless new-tab clicks are only reliable in Chromium");
    await open(page);
    await fold(page);
    const opened = context.waitForEvent("page");
    await rail(page)
        .getByRole("link", { name: "Releases" })
        .click({ modifiers: ["ControlOrMeta"] });
    const tab = await opened;
    await expect(tab).toHaveURL(/rail-nav#releases$/);
    expect(page.url()).not.toContain("#releases");
});

test("the search button expands the rail and puts the caret in the field, in one action", async ({
    page,
}) => {
    await open(page);
    await fold(page);
    const button = rail(page).getByRole("button", { name: "Search destinations" });
    await button.focus();
    await expect(page.locator(".rail-demo-sidebar .tooltip:not([class*='rail-'])")).toBeVisible();
    await page.keyboard.press("Enter");

    await expect(rail(page)).toHaveAttribute("data-state", "expanded");
    const field = rail(page).getByRole("searchbox", { name: "Search destinations" });
    await expect(field).toBeFocused();
    await page.keyboard.type("rel");
    await expect(rail(page).getByRole("link")).toHaveText([/Releases/]);

    // Folded again there is no field to read the filter from, so every destination shows.
    await fold(page);
    await expect(rail(page).getByRole("link")).toHaveCount(NAMES.length);
});

test("at 320px the same list is in a drawer, with full labels", async ({ page }) => {
    await open(page, NARROW);
    await expect(page.locator(".rail-demo-sidebar")).toBeHidden();
    const menu = page.getByRole("button", { name: "Menu" });
    await menu.focus();
    await page.keyboard.press("Enter");
    const drawer = page.getByRole("dialog", { name: "Menu" });
    await expect(drawer).toBeVisible();
    await expect(drawer.getByRole("button", { name: /navigation/ })).toHaveCount(0);
    for (const name of NAMES) {
        const label = drawer.getByRole("link", { name, exact: true }).locator(".rail-link-label");
        expect((await label.boundingBox())!.width).toBeGreaterThan(20);
    }
    expect(
        await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0);
    await expectNoViolations(page);

    // Escape closes the drawer and focus goes back to the button that opened it.
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(menu).toBeFocused();

    // Following a destination closes it.
    await menu.click();
    await drawer.getByRole("link", { name: "Feedback" }).focus();
    await page.keyboard.press("Enter");
    await expect(drawer).toBeHidden();
    await expect(page).toHaveURL(/#feedback$/);
});

// The themes' "Rail navigation" section (P67-T4): mirrored for right-to-left, and no width slide for reduced motion.
for (const rtl of [false, true]) {
    test(`folded ${rtl ? "right-to-left" : "left-to-right"}: the chevron and the label take the page's side`, async ({
        page,
    }) => {
        await open(page);
        if (rtl) await page.evaluate(() => (document.documentElement.dir = "rtl"));
        const chevron = () =>
            rail(page)
                .locator(".rail-nav-toggle")
                .evaluate((b) => getComputedStyle(b, "::before").rotate);
        expect(await chevron()).toBe(rtl ? "45deg" : "-45deg");
        // A click before the prerendered page hydrates can be lost: click until the rail folds.
        await expect(async () => {
            if ((await rail(page).getAttribute("data-state")) === "expanded")
                await rail(page).locator(".rail-nav-toggle").click();
            await expect(rail(page)).toHaveAttribute("data-state", "compact", { timeout: 500 });
        }).toPass();
        await page.waitForFunction(() =>
            document.getAnimations().every((a) => a.playState !== "running"),
        );
        expect(await chevron()).toBe(rtl ? "-135deg" : "135deg");

        await page.mouse.move(640, 700);
        const link = rail(page).getByRole("link", { name: "Releases" });
        await link.hover();
        await expect(tip(page, "Releases")).toBeVisible();
        const [l, t] = [(await link.boundingBox())!, (await tip(page, "Releases").boundingBox())!];
        if (rtl) expect(t.x + t.width).toBeLessThanOrEqual(l.x + 1);
        else expect(t.x).toBeGreaterThanOrEqual(l.x + l.width - 1);
    });
}

test("the rail's width slides only when motion is welcome", async ({ page }) => {
    const slide = () =>
        rail(page).evaluate((n) => [
            getComputedStyle(n).transitionProperty,
            getComputedStyle(n).transitionDuration,
        ]);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await open(page);
    expect(await slide()).toEqual(["inline-size", "0.2s"]);
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect((await slide())[1]).toBe("0s");
});
