import { test, expect, type Locator, type Page } from "@playwright/test";

// Speech separators around visually hidden text (tasks.md P96-T27). Orca reads the text Chromium exposes, and joined a link
// to its hidden new-tab hint and a block caption to its heading when the space between them was a plain one: layout drops
// a collapsible space at the edge of the clipped hidden span, and so does the exposed text. The example keeps each
// separator as a no-break space. These tests check the exposed text in Chromium (they fail with the no-break spaces
// replaced by plain ones, or taken out), the accessible names in every engine, after a theme switch, with a Welsh heading
// wrapped at 320px, and by keyboard.

const NBSP = String.fromCharCode(0xa0);

const expected = {
    en: {
        lang: "English",
        headings: [
            "Medicines & Diagnostics: Product B roadmap",
            "Digital Services for the Public: Product A roadmap",
        ],
        link: "Riverside Health app (opens in a new tab)",
    },
    cy: {
        lang: "Cymraeg",
        headings: [
            "Meddyginiaethau a Diagnosteg: Trywydd Cynnyrch B",
            "Gwasanaethau Digidol Cyhoeddus: Product A roadmap",
        ],
        link: "Ap Iechyd Glan yr Afon (yn agor mewn tab newydd)",
    },
} as const;

async function open(page: Page, lang: "en" | "cy") {
    await page.goto("/speech-separators");
    await page.waitForLoadState("networkidle");
    await page.getByRole("radio", { name: expected[lang].lang }).check();
    const section = page.locator("section.speech-separators");
    await expect(section).toHaveAttribute("lang", lang);
    return section;
}

// The text Chromium exposes for an element, as a screen reader that reads text runs (Orca) joins it: every StaticText
// node under the element, in order, with nothing added between them. Chromium only (the DevTools protocol).
async function exposedText(page: Page, target: Locator) {
    const marker = "speech-separators-probe";
    await target.evaluate((el, m) => el.setAttribute("data-probe", m), marker);
    const client = await page.context().newCDPSession(page);
    try {
        const { root } = await client.send("DOM.getDocument", { depth: 0 });
        const { nodeId } = await client.send("DOM.querySelector", {
            nodeId: root.nodeId,
            selector: `[data-probe="${marker}"]`,
        });
        const { nodes } = await client.send("Accessibility.queryAXTree", {
            nodeId,
            role: "StaticText",
        });
        return nodes.map((node) => String(node.name?.value ?? "")).join("");
    } finally {
        await target.evaluate((el) => el.removeAttribute("data-probe"));
        await client.detach();
    }
}

// "Caption: title" as an accessible name: engines may add a space where the hidden separator starts (it is clipped, so
// they treat it as its own box), but the words, the colon and the space after it must all be there, in that order.
function looseName(heading: string) {
    const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, (c) => "\\" + c);
    const [caption, title] = heading.split(": ");
    return new RegExp(`^${escape(caption)}\\s*:\\s+${escape(title)}$`);
}

// The exposed text with a no-break space read as a space, as speech does.
const spoken = (text: string) => text.split(NBSP).join(" ");

for (const lang of ["en", "cy"] as const) {
    test(`${lang}: the exposed text keeps the space before the hint and after the caption`, async ({
        page,
        browserName,
    }) => {
        test.skip(browserName !== "chromium", "reads Chromium's accessibility tree");
        const section = await open(page, lang);
        const headings = section.getByRole("heading", { level: 3 });
        for (const [i, heading] of expected[lang].headings.entries()) {
            expect(spoken(await exposedText(page, headings.nth(i)))).toBe(heading);
        }
        expect(spoken(await exposedText(page, section.getByRole("link")))).toBe(
            expected[lang].link,
        );
    });

    test(`${lang}: the names keep their words apart in every engine`, async ({ page }) => {
        const section = await open(page, lang);
        const headings = section.getByRole("heading", { level: 3 });
        for (const [i, heading] of expected[lang].headings.entries()) {
            // Engines may add a space where the hidden span starts; the words and their order must hold.
            await expect(headings.nth(i)).toHaveAccessibleName(looseName(heading));
        }
        await expect(section.getByRole("link")).toHaveAccessibleName(expected[lang].link);
        // The separators are in the markup as no-break spaces, the one space layout cannot collapse.
        // (textContent, not toHaveText, which reads a no-break space as a space.)
        await expect(section.getByRole("link")).toHaveJSProperty(
            "textContent",
            expected[lang].link.replace(" (", NBSP + "("),
        );
    });
}

test("cy: the English-only title is marked lang=en inside the Welsh heading", async ({ page }) => {
    const section = await open(page, "cy");
    const heading = section.getByRole("heading", { name: /Gwasanaethau Digidol Cyhoeddus/ });
    await expect(heading.locator('span[lang="en"]')).toHaveText("Product A roadmap");
    await expect(
        section.getByRole("heading", { name: /Trywydd Cynnyrch B/ }).locator("[lang]"),
    ).toHaveCount(0);
});

test("keyboard: Tab reaches the link, which is named with its hint", async ({
    page,
    browserName,
}) => {
    test.skip(browserName === "webkit", "WebKit leaves links out of the Tab order by default");
    const section = await open(page, "cy");
    const link = section.getByRole("link");
    await section.getByRole("heading", { level: 3 }).last().focus();
    await page.keyboard.press("Tab");
    await expect(link).toBeFocused();
    await expect(link).toHaveAccessibleName(expected.cy.link);
});

test("a theme switch and a wrapped Welsh heading leave the exposed text intact", async ({
    page,
    browserName,
}) => {
    test.skip(browserName !== "chromium", "reads Chromium's accessibility tree");
    await page.setViewportSize({ width: 320, height: 800 });
    const section = await open(page, "cy");
    const heading = section.getByRole("heading", { level: 3 }).last();
    const link = section.getByRole("link");
    for (const slug of [
        "united-kingdom-national-health-service-wales-dhcw-design-system",
        "united-kingdom-national-health-service-wales-dhcw-design-system-dark",
        "dark",
    ]) {
        await page.evaluate((s) => {
            const sheet = document.querySelector('link[data-lily-theme-picker="theme"]')!;
            sheet.setAttribute("href", `/themes/${s}.css`);
            document.documentElement.setAttribute("data-theme", s);
        }, slug);
        await expect(page.locator("html")).toHaveAttribute("data-theme", slug);
        await page.waitForFunction(
            (s) => [...document.styleSheets].some((sheet) => sheet.href?.endsWith(`/${s}.css`)),
            slug,
        );
        // The Welsh caption wraps at 320px: it takes more than one line.
        const caption = heading.locator(".speech-separators-caption");
        const lineHeight = await caption.evaluate((el) =>
            parseFloat(getComputedStyle(el).lineHeight),
        );
        expect((await caption.boundingBox())!.height).toBeGreaterThan(1.5 * lineHeight);
        expect(spoken(await exposedText(page, heading))).toBe(expected.cy.headings[1]);
        expect(spoken(await exposedText(page, link))).toBe(expected.cy.link);
    }
});
