// An open menu and a tooltip stay beside their trigger near a viewport edge, and reachable without CSS anchor positioning
// (tasks.md P96-T26; the Roadmaps tracker, "Keep an open menu beside its trigger as the viewport changes" and "Position
// tooltips without CSS anchors"). The trigger sits at the bottom-right of a 320 by 620 viewport, inside a scrolling
// container, with long Welsh labels, under the light theme and the two DHCW themes. Each runs twice: as the theme is,
// where every engine here has anchor positioning, and with the theme's anchor rules switched off (its
// `@supports (position-area: block-end)` blocks made false), as in a browser without it. With anchors the popup sits
// against its trigger, flipped above it; without, it is wherever the browser's popover style puts it, but always whole
// inside the viewport, so every action can still be reached. Escape closes the menu and returns focus to its trigger,
// and dismisses the tooltip with focus left where it was; the pointer can cross the gap onto the tooltip.
import { createRawSnippet, flushSync, mount, unmount } from "svelte";
import { afterEach, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import DropdownMenu from "../components/DropdownMenu/DropdownMenu.svelte";
import Tooltip from "../components/Tooltip/Tooltip.svelte";
import light from "../../themes/light.css?raw";
import dhcw from "../../themes/united-kingdom-national-health-service-wales-dhcw-design-system.css?raw";
import dhcwDark from "../../themes/united-kingdom-national-health-service-wales-dhcw-design-system-dark.css?raw";

const THEMES = { light, "DHCW Light": dhcw, "DHCW Dark": dhcwDark };
const WITHOUT_ANCHORS = (css: string) =>
    css.replaceAll(
        "@supports (position-area: block-end)",
        "@supports (lily-no-anchor-positioning: none)",
    );
const anchored = globalThis.CSS?.supports?.("position-area: block-end") ?? false;
const WIDTH = 320;
const HEIGHT = 620;

const cases = Object.entries(THEMES).flatMap(([name, css]) => [
    [name, "with anchor positioning", css, true] as const,
    [name, "without anchor positioning", WITHOUT_ANCHORS(css), false] as const,
]);

const items = createRawSnippet(() => ({
    render: () =>
        '<div><div role="menuitem" tabindex="-1">Gweld y map ffordd mewn tab newydd</div><div role="menuitem" tabindex="-1">Copïo dolen i’r map ffordd hwn</div><div role="menuitemradio" aria-checked="false" tabindex="-1">English</div><div role="menuitemradio" aria-checked="true" tabindex="-1">Cymraeg</div></div>',
}));

let mounted: Record<string, unknown> | undefined;
const added: Element[] = [];
afterEach(async () => {
    if (mounted) unmount(mounted);
    mounted = undefined;
    for (const node of added.splice(0)) node.remove();
    await page.viewport(414, 896);
});

const frame = () =>
    new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

async function setUp(css: string) {
    await page.viewport(WIDTH, HEIGHT);
    const style = document.createElement("style");
    style.textContent = css;
    document.head.append(style);
    // A scrolling container filling the viewport, the trigger near its bottom-right corner.
    const scroller = document.createElement("div");
    scroller.style.cssText = "position: fixed; inset: 0; overflow: auto";
    const content = document.createElement("div");
    content.style.cssText =
        "block-size: 2000px; padding-block-start: 540px; text-align: end; padding-inline-end: 8px";
    scroller.append(content);
    // Somewhere for the pointer to go that is neither the trigger nor its popup.
    const elsewhere = document.createElement("p");
    elsewhere.id = "elsewhere";
    elsewhere.textContent = "Mapiau ffyrdd";
    elsewhere.style.cssText =
        "position: fixed; inset-block-start: 8px; inset-inline-start: 8px; margin: 0";
    document.body.append(scroller, elsewhere);
    added.push(style, scroller, elsewhere);
    return { scroller, host: content };
}

function insideViewport(element: Element) {
    const r = element.getBoundingClientRect();
    const where = `${r.left},${r.top} to ${r.right},${r.bottom}`;
    expect(r.width, where).toBeGreaterThan(0);
    expect(r.left, where).toBeGreaterThanOrEqual(-0.5);
    expect(r.top, where).toBeGreaterThanOrEqual(-0.5);
    expect(r.right, where).toBeLessThanOrEqual(window.innerWidth + 0.5);
    expect(r.bottom, where).toBeLessThanOrEqual(window.innerHeight + 0.5);
}

// The gap between two boxes, 0 when they touch or overlap.
function gap(a: Element, b: Element) {
    const p = a.getBoundingClientRect();
    const q = b.getBoundingClientRect();
    const dx = Math.max(0, q.left - p.right, p.left - q.right);
    const dy = Math.max(0, q.top - p.bottom, p.top - q.bottom);
    return Math.max(dx, dy);
}

function menuIsUsable(button: HTMLElement, popup: HTMLElement, withAnchors: boolean) {
    insideViewport(popup);
    for (const item of popup.querySelectorAll("[role^='menuitem']")) insideViewport(item);
    if (withAnchors) {
        // Flipped above the low trigger, against it, not over it.
        expect(gap(button, popup)).toBeLessThanOrEqual(12);
        expect(popup.getBoundingClientRect().bottom).toBeLessThanOrEqual(
            button.getBoundingClientRect().top + 1,
        );
    }
}

test.each(cases)(
    "%s, %s: an open menu near the edge stays whole and beside its trigger",
    async (_, __, css, withAnchors) => {
        if (withAnchors && !anchored) return;
        const { scroller, host } = await setUp(css);
        mounted = mount(DropdownMenu, {
            target: host,
            props: { label: "Rhagor o gamau gweithredu", initialFocus: "first", children: items },
        });
        flushSync();
        const button = host.querySelector<HTMLButtonElement>(".dropdown-menu-trigger")!;
        const popup = host.querySelector<HTMLElement>(".dropdown-menu-popup")!;
        insideViewport(button);

        // By keyboard: ArrowDown opens it on its first item.
        button.focus();
        await userEvent.keyboard("{ArrowDown}");
        await expect.poll(() => popup.matches(":popover-open")).toBe(true);
        expect(document.activeElement?.textContent).toBe("Gweld y map ffordd mewn tab newydd");
        menuIsUsable(button, popup, withAnchors);
        await userEvent.keyboard("{End}");
        expect(document.activeElement?.textContent).toBe("Cymraeg");
        await userEvent.keyboard("{Escape}");
        await expect.poll(() => popup.matches(":popover-open")).toBe(false);
        expect(document.activeElement).toBe(button);

        // By pointer, then the container scrolls and the viewport shrinks while it is open.
        await userEvent.click(button);
        await expect.poll(() => popup.matches(":popover-open")).toBe(true);
        menuIsUsable(button, popup, withAnchors);
        scroller.scrollTop = 40;
        await frame();
        expect(popup.matches(":popover-open")).toBe(true);
        menuIsUsable(button, popup, withAnchors);
        await page.viewport(WIDTH - 40, HEIGHT - 60);
        await frame();
        insideViewport(button);
        menuIsUsable(button, popup, withAnchors);
        // A pointer opening focuses the menu itself, so Escape reaches it.
        expect(document.activeElement).toBe(popup);
        await userEvent.keyboard("{Escape}");
        await expect.poll(() => popup.matches(":popover-open")).toBe(false);
        expect(document.activeElement).toBe(button);
    },
);

// The themes give an anchored tooltip `max-width: calc(100vw - 1rem)` on a content box, so with its padding and border a
// long label is wider than a 320px viewport, no fallback position fits, and it runs off the edge (seen in Chromium,
// Firefox and WebKit, 2026-12-17). Until the themes size it as a border box, the consumer's one line below does; the
// pinned test after this one turns red when the themes are fixed, and then goes.
const BORDER_BOX = ".tooltip { box-sizing: border-box; }";

async function tooltipNearEdge(css: string, withAnchors: boolean) {
    const { host } = await setUp(css);
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.setAttribute("aria-label", "Mapiau ffyrdd");
    trigger.textContent = "M";
    host.append(trigger);
    mounted = mount(Tooltip, {
        target: host,
        props: { label: "Mapiau ffyrdd sydd wedi’u cyhoeddi gan eich sefydliad", trigger },
    });
    flushSync();
    const tooltip = host.querySelector<HTMLElement>(".tooltip")!;
    const shown = () => tooltip.matches(":popover-open");

    await userEvent.hover(trigger);
    await expect.poll(shown).toBe(true);
    insideViewport(tooltip);
    if (withAnchors) expect(gap(trigger, tooltip)).toBeLessThanOrEqual(16);

    // Across the gap onto the tooltip itself (WCAG 1.4.13, hoverable): it stays, past the leave delay.
    await userEvent.hover(tooltip);
    await new Promise((resolve) => setTimeout(resolve, 250));
    expect(shown()).toBe(true);
    await userEvent.hover(document.getElementById("elsewhere")!);
    await expect.poll(shown).toBe(false);

    // Keyboard focus shows it; Escape hides it and focus stays on the trigger.
    await userEvent.keyboard("{Shift}");
    trigger.focus();
    await expect.poll(shown).toBe(true);
    insideViewport(tooltip);
    await userEvent.keyboard("{Escape}");
    await expect.poll(shown).toBe(false);
    expect(document.activeElement).toBe(trigger);
}

test.each(cases)(
    "%s, %s: a tooltip near the edge stays whole, hoverable and dismissible",
    async (_, __, css, withAnchors) => {
        if (withAnchors && !anchored) return;
        await tooltipNearEdge(css + "\n" + BORDER_BOX, withAnchors);
    },
);

test.fails.each(cases.filter(([, , , withAnchors]) => withAnchors && anchored))(
    "%s, %s, the theme's own tooltip box: still runs off a 320px viewport (themes follow-up)",
    async (_, __, css, withAnchors) => {
        await tooltipNearEdge(css, withAnchors);
    },
);
