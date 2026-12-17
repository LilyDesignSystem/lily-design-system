// Navigation hooks (tasks.md P96-T24; the Roadmaps tracker, "P1 · Headless — Navigation" and the DHCW tracker's "Menus and
// navigation"). Under the light and dark themes and the two NHS Wales DHCW themes, at 320px with long Welsh labels:
//
// - a DropdownMenu's items, group heading, separator, icon and selected mark are drawn from the roles and states the
//   components already render (the "Navigation hooks" section every theme shares), with current, expanded, disabled and
//   focused items readable on their own fill;
// - a drawer's edge stands out from the dimmed backdrop (3:1, WCAG 1.4.11), which a dark theme's own surface does not;
// - a Splitter's hit area is 24px wide (WCAG 2.5.8), and 44px under a coarse pointer (2.5.5), whatever its drawn width.
import { createRawSnippet, flushSync, mount, unmount } from "svelte";
import { afterEach, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import DropdownMenu from "../components/DropdownMenu/DropdownMenu.svelte";
import light from "../../themes/light.css?raw";
import dark from "../../themes/dark.css?raw";
import dhcw from "../../themes/united-kingdom-national-health-service-wales-dhcw-design-system.css?raw";
import dhcwDark from "../../themes/united-kingdom-national-health-service-wales-dhcw-design-system-dark.css?raw";
import { contrast, over, rgba } from "./colour";

const THEMES = Object.entries({
    light,
    dark,
    "DHCW Light": dhcw,
    "DHCW Dark": dhcwDark,
});

let mounted: Record<string, unknown> | undefined;
let style: HTMLStyleElement | undefined;
afterEach(async () => {
    if (mounted) unmount(mounted);
    mounted = undefined;
    style?.remove();
    style = undefined;
    document.body.innerHTML = "";
    await page.viewport(414, 896);
});

function theme(css: string) {
    style = document.createElement("style");
    style.textContent = css;
    document.head.append(style);
}

// A theme variable as the browser resolves it on `element`.
function resolved(element: Element, property: string) {
    const probe = document.createElement("span");
    probe.style.color = `var(${property})`;
    element.append(probe);
    const value = getComputedStyle(probe).color;
    probe.remove();
    return rgba(value);
}

// The opaque colour behind `element`: its own background, else its nearest ancestor's, laid over the page.
function ground(element: Element) {
    const layers = [];
    for (let node: Element | null = element; node; node = node.parentElement) {
        const c = rgba(getComputedStyle(node).backgroundColor);
        if (c[3] > 0) layers.push(c);
        if (c[3] === 255) break;
    }
    let colour = resolved(document.body, "--lily-surface");
    for (const layer of layers.reverse()) colour = over(layer, colour);
    return colour;
}

const textContrast = (element: Element) =>
    contrast(rgba(getComputedStyle(element).color), ground(element));

const items = createRawSnippet(() => ({
    render: () =>
        "<div>" +
        '<div class="menu-group" role="group" aria-label="Gweithredoedd ar gyfer y map ffordd hwn">' +
        '<div class="menu-group-heading" aria-hidden="true">Gweithredoedd ar gyfer y map ffordd hwn</div>' +
        '<div role="menuitem" tabindex="-1" id="first"><svg aria-hidden="true" viewBox="0 0 16 16"><path d="M2 8h12" stroke="currentColor"/></svg>Agor y map ffordd mewn ffenestr newydd ar wahân</div>' +
        '<div role="menuitem" tabindex="-1" id="parent" aria-haspopup="menu" aria-expanded="true">Rhannu â thîm arall yn y sefydliad</div>' +
        "</div>" +
        '<div role="separator" id="separator"></div>' +
        '<div role="menuitemcheckbox" tabindex="-1" id="checked" aria-checked="true">Dangos cerrig milltir</div>' +
        '<div role="menuitemcheckbox" tabindex="-1" id="unchecked" aria-checked="false">Dangos dibyniaethau rhwng prosiectau</div>' +
        '<div role="menuitem" tabindex="-1" id="disabled" aria-disabled="true">Dileu’r map ffordd (does gennych ddim caniatâd)</div>' +
        '<div role="menuitem" tabindex="-1" id="current" aria-current="page">Trosolwg o’r map ffordd</div>' +
        "</div>",
}));

const byId = (id: string) => document.getElementById(id)!;

// Where a text node starts, so labels can be compared whatever marks sit before them.
function textStart(element: Element) {
    const text = [...element.childNodes].find((n) => n.nodeType === Node.TEXT_NODE)!;
    const range = document.createRange();
    range.selectNodeContents(text);
    return range.getBoundingClientRect().left;
}

test.each(THEMES)(
    "%s: a menu's items, group heading, separator, icon and selected mark, in every state, at 320px",
    async (_, css) => {
        await page.viewport(320, 640);
        theme(css);
        const host = document.createElement("div");
        document.body.append(host);
        mounted = mount(DropdownMenu, {
            target: host,
            props: { label: "Rhagor o gamau gweithredu", initialFocus: "first", children: items },
        });
        flushSync();
        const button = host.querySelector<HTMLButtonElement>(".dropdown-menu-trigger")!;
        const popup = host.querySelector<HTMLElement>(".dropdown-menu-popup")!;
        button.focus();
        await userEvent.keyboard("{ArrowDown}");
        await expect.poll(() => popup.matches(":popover-open")).toBe(true);

        // The menu and every item fit the viewport; long labels wrap inside their item.
        const menu = popup.getBoundingClientRect();
        expect(menu.right).toBeLessThanOrEqual(innerWidth + 0.5);
        expect(menu.left).toBeGreaterThanOrEqual(-0.5);
        const all = [...popup.querySelectorAll<HTMLElement>("[role^='menuitem']")];
        for (const item of all) {
            const r = item.getBoundingClientRect();
            expect(r.right, item.id).toBeLessThanOrEqual(menu.right + 0.5);
            expect(r.height, `${item.id} is a 24px target`).toBeGreaterThanOrEqual(24);
            expect(getComputedStyle(item).display, item.id).toBe("flex");
            expect(item.scrollWidth, `${item.id} wraps`).toBeLessThanOrEqual(item.clientWidth + 1);
        }

        // Group heading: drawn once, wrapping.
        const heading = popup.querySelector<HTMLElement>(".menu-group-heading")!;
        expect(heading.getBoundingClientRect().height).toBeGreaterThan(0);
        expect(heading.scrollWidth).toBeLessThanOrEqual(heading.clientWidth + 1);

        // Icon: kept at its size beside a wrapping label.
        const icon = byId("first").querySelector("svg")!;
        const fontSize = parseFloat(getComputedStyle(byId("first")).fontSize);
        expect(icon.getBoundingClientRect().width).toBeCloseTo(1.25 * fontSize, 0);
        expect(getComputedStyle(icon).flexShrink).toBe("0");

        // Separator: a drawn rule, no taller than its line.
        const separator = getComputedStyle(byId("separator"));
        expect(separator.borderTopStyle).toBe("solid");
        expect(parseFloat(separator.borderTopWidth)).toBeGreaterThanOrEqual(1);
        expect(byId("separator").getBoundingClientRect().height).toBeLessThanOrEqual(
            parseFloat(separator.borderTopWidth) + 0.5,
        );

        // Selected mark: shown on the checked item only, in a column both keep, so the labels line up.
        const mark = (id: string) => getComputedStyle(byId(id), "::before");
        expect(mark("checked").visibility).toBe("visible");
        expect(parseFloat(mark("checked").width)).toBeGreaterThan(0);
        expect(mark("unchecked").visibility).toBe("hidden");
        expect(textStart(byId("checked"))).toBeCloseTo(textStart(byId("unchecked")), 0);
        expect(mark("checked").content, "no text for a screen reader to read").toMatch(
            /^(""|none)$/,
        );

        // Expanded: a submenu's parent is filled and carries a chevron.
        expect(getComputedStyle(byId("parent"), "::after").content).toBe('""');
        expect(rgba(getComputedStyle(byId("parent")).backgroundColor)[3]).toBeGreaterThan(0);

        // Disabled: muted, at full opacity, still readable (4.5:1).
        expect(getComputedStyle(byId("disabled")).opacity).toBe("1");
        expect(getComputedStyle(byId("disabled")).color).not.toBe(
            getComputedStyle(byId("current")).color,
        );

        // Current: bold, never colour alone.
        expect(Number(getComputedStyle(byId("current")).fontWeight)).toBeGreaterThanOrEqual(700);

        // Focus: the focused item is filled; every item, focused or not, reads at 4.5:1 on its own fill.
        expect(document.activeElement).toBe(byId("first"));
        expect(rgba(getComputedStyle(byId("first")).backgroundColor)[3]).toBeGreaterThan(0);
        for (const item of all) expect(textContrast(item), item.id).toBeGreaterThanOrEqual(4.5);
        await userEvent.keyboard("{End}");
        expect(document.activeElement).toBe(byId("current"));
        expect(textContrast(byId("current"))).toBeGreaterThanOrEqual(4.5);
        await userEvent.keyboard("{Escape}");
    },
);

test.each(THEMES)("%s: a drawer's edge stands out from its backdrop (3:1)", async (_, css) => {
    await page.viewport(320, 640);
    theme(css);
    const drawer = document.createElement("dialog");
    drawer.className = "drawer";
    drawer.setAttribute("aria-label", "Llywio");
    drawer.innerHTML = "<p>Mapiau ffyrdd</p>";
    document.body.append(drawer);
    drawer.showModal();
    const s = getComputedStyle(drawer);
    const backdrop = over(
        rgba(getComputedStyle(drawer, "::backdrop").backgroundColor),
        resolved(document.body, "--lily-surface"),
    );
    const edge = rgba(s.getPropertyValue("border-inline-start-color"));
    expect(parseFloat(s.getPropertyValue("border-inline-start-width"))).toBeGreaterThanOrEqual(2);
    expect(contrast(edge, backdrop)).toBeGreaterThanOrEqual(3);
    drawer.close();
});

function splitter(css: string) {
    theme(css);
    document.body.innerHTML = `
        <div style="display: flex; block-size: 200px">
            <div style="flex: 1" id="start">Llywio</div>
            <div class="splitter" role="separator" aria-orientation="vertical" aria-label="Lled y llywio" aria-valuenow="50" tabindex="0"></div>
            <div style="flex: 1" id="end">Prif gynnwys</div>
        </div>`;
    const bar = document.querySelector<HTMLElement>(".splitter")!;
    const r = bar.getBoundingClientRect();
    const hits = (dx: number) =>
        document.elementFromPoint(r.left + r.width / 2 + dx, r.top + r.height / 2) === bar;
    return { bar, width: r.width, hits };
}

test.each(THEMES)("%s: a Splitter is a 24px target, whatever its drawn width", async (_, css) => {
    const { bar, width, hits } = splitter(css);
    expect(width).toBeLessThan(24);
    expect(hits(-11) && hits(11), "11px either side of the bar's centre").toBe(true);
    expect(hits(-14) || hits(14), "but not the panes beyond 12px").toBe(false);
    expect(getComputedStyle(bar).cursor).toBe("col-resize");
});

test.each(THEMES)("%s: under a coarse pointer a Splitter is a 44px target", async (_, css) => {
    // The theme as a touch screen reads it: its (pointer: coarse) blocks made to apply.
    const { hits } = splitter(css.replaceAll("@media (pointer: coarse)", "@media all"));
    expect(hits(-21) && hits(21), "21px either side of the bar's centre").toBe(true);
});
