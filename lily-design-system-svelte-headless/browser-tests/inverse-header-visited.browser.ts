// Visited links in an inverse header, checked by eye rather than by computed style (the Roadmaps DHCW tracker, "Verify
// visited links visually" and "Inverse header links"; tasks.md P96-T24). A browser hides a visited link's colour from
// getComputedStyle, so each state is screenshotted and its ink measured against its ground: at rest, hovered, keyboard
// focused, focused and hovered, and pressed with the pointer still over the focused link (a Playwright mouse press, in
// Chromium, Firefox and WebKit alike).
//
// Playwright's browsers keep no history, so :visited never matches in them (measured 2026-12-17 in all three engines:
// not the test page itself, a pushed or replaced history entry, or a page loaded in a frame). The test therefore applies the
// theme's own :visited rules to links marked data-lily-visited, and the user agent's VisitedText to a link the theme
// leaves alone. That is faithful: a browser lets :visited change colours only, and colours are all those rules set. Both NHS Wales DHCW themes, on the staff navy (#1b365d) and the public blue
// (#325083) header bands, with a language link and the header's navigation, one link the current page.
import { afterEach, expect, test } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import dhcw from "../../themes/united-kingdom-national-health-service-wales-dhcw-design-system.css?raw";
import dhcwDark from "../../themes/united-kingdom-national-health-service-wales-dhcw-design-system-dark.css?raw";
import { inkOnGround } from "./colour";

const THEMES = { "DHCW Light": dhcw, "DHCW Dark": dhcwDark };
const BANDS = { "staff navy": "#1b365d", "public blue": "#325083" };
const cases = Object.entries(THEMES).flatMap(([name, css]) =>
    Object.entries(BANDS).map(([band, colour]) => [name, band, css, colour] as const),
);

let style: HTMLStyleElement | undefined;
const stopNavigation = (event: Event) => event.preventDefault();
afterEach(async () => {
    style?.remove();
    document.removeEventListener("click", stopNavigation, true);
    document.body.innerHTML = "";
    await commands.mouseUp().catch(() => {});
    await page.viewport(414, 896);
});

const VISITED = "#visited";
const UNVISITED = "#unvisited";

// The theme as a visited link sees it: its :visited rules on [data-lily-visited], and the user agent's visited colour
// beneath every author rule.
const asVisited = (css: string) => {
    expect(css).toContain(":visited");
    return (
        "@layer lily-test-user-agent { a[data-lily-visited] { color: VisitedText; } }\n" +
        css.replaceAll(":visited", "[data-lily-visited]")
    );
};

function render(css: string, band: string) {
    style = document.createElement("style");
    style.textContent = asVisited(css);
    document.head.append(style);
    document.addEventListener("click", stopNavigation, true);
    document.documentElement.lang = "cy";
    document.body.innerHTML = `
        <button type="button" id="before">Cyn</button>
        <header class="header" style="inline-size: 200px; --lily-header-background: ${band}; --lily-header-color: #ffffff; --lily-header-link-color: #ffffff">
            <a class="language-link" id="language" href="${VISITED}" data-lily-visited>Newid iaith y dudalen hon i Gymraeg</a>
            <nav class="navigation-menu" aria-label="Prif lywio">
                <ul class="navigation-menu-list">
                    <li><a id="current" href="${VISITED}" data-lily-visited aria-current="page">Mapiau ffyrdd</a></li>
                    <li><a id="other" href="${VISITED}" data-lily-visited>Aelodau’r tîm</a></li>
                </ul>
            </nav>
        </header>
        <p style="padding: 8px"><a class="language-link" id="page-visited" href="${VISITED}" data-lily-visited>English</a>
            <a class="language-link" id="page-unvisited" href="${UNVISITED}">English</a></p>
        <p id="elsewhere" style="padding: 8px">Mapiau</p>`;
}

const byId = (id: string) => document.getElementById(id)!;

async function readable(id: string, state: string) {
    const { ratio, ink, ground } = await inkOnGround(byId(id));
    expect(ratio, `${id} ${state}: ink ${ink} on ${ground}`).toBeGreaterThanOrEqual(4.5);
}

test.each(cases)(
    "%s on the %s band: visited header links read in every state",
    async (_, __, css, band) => {
        await page.viewport(320, 640);
        render(css, band);

        // Outside the header a visited link is drawn in the theme's visited colour, so the marking works.
        const [visited, unvisited] = [
            await inkOnGround(byId("page-visited")),
            await inkOnGround(byId("page-unvisited")),
        ];
        expect(visited.ink.join(), "a visited link outside the header looks visited").not.toBe(
            unvisited.ink.join(),
        );

        for (const id of ["language", "current", "other"]) {
            await userEvent.hover(byId("elsewhere"));
            await readable(id, "at rest");
            await userEvent.hover(byId(id));
            await readable(id, "hovered");

            byId("before").focus();
            await userEvent.keyboard("{Shift}");
            byId(id).focus();
            expect(byId(id).matches(":focus-visible")).toBe(true);
            await userEvent.hover(byId("elsewhere"));
            await readable(id, "focused");
            await userEvent.hover(byId(id));
            await readable(id, "focused and hovered");
            await commands.mouseDown();
            expect(byId(id).matches(":active"), `${id} is pressed`).toBe(true);
            await readable(id, "focused, hovered and pressed");
            await commands.mouseUp();
            (document.activeElement as HTMLElement | null)?.blur();
        }
    },
);
