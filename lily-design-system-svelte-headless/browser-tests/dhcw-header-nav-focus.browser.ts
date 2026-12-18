// The NHS Wales DHCW themes' header navigation focus against DHCW v1.9.0 (tasks.md P96-T56; spec/lessons/dhcw-design-system,
// 2026-12-17 refresh), which tests that a focused secondary navigation link fills with #ffeb3b across the whole link. Lily's
// DHCW themes already did: the link is the whole target (inline-block, padded), so the fill covers it, with DHCW's dark bar
// below. This keeps it so. Focus is moved after a key press, so every engine shows :focus-visible (WebKit does not Tab to
// links by default).
import { afterEach, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import light from "../../themes/united-kingdom-national-health-service-wales-dhcw-design-system.css?raw";
import dark from "../../themes/united-kingdom-national-health-service-wales-dhcw-design-system-dark.css?raw";
import { contrast, rgba } from "./colour";

let style: HTMLStyleElement | undefined;
afterEach(() => {
    style?.remove();
    document.body.innerHTML = "";
});

test.each([
    ["light", light],
    ["dark", dark],
])(
    "DHCW %s: a focused header navigation link fills yellow across the whole link",
    async (_, css) => {
        style = document.createElement("style");
        style.textContent = css;
        document.head.append(style);
        document.body.innerHTML = `<header class="header"><nav class="navigation-menu" aria-label="Main">
        <ul class="navigation-menu-list"><li><a href="#roadmaps">Roadmaps</a></li><li><a href="#teams">Teams</a></li></ul>
        </nav></header>`;
        const link = document.querySelector<HTMLAnchorElement>('a[href="#teams"]')!;
        await userEvent.keyboard("{Shift}");
        link.focus();
        expect(link.matches(":focus-visible")).toBe(true);
        const box = getComputedStyle(link);
        const fill = rgba(box.backgroundColor);
        expect(fill).toEqual(rgba("#ffeb3b"));
        expect(contrast(rgba(box.color), fill)).toBeGreaterThanOrEqual(7);
        // The whole link: its box is the list item's, padding included, so the fill is the target, not the words alone.
        const a = link.getBoundingClientRect();
        const li = link.parentElement!.getBoundingClientRect();
        expect(Math.abs(a.width - li.width)).toBeLessThanOrEqual(1);
        expect(Math.abs(a.height - li.height)).toBeLessThanOrEqual(1);
        expect(parseFloat(box.paddingTop)).toBeGreaterThan(0);
        // Not colour alone: DHCW's dark bar below the fill.
        expect(box.boxShadow).toMatch(/4px/);
    },
);
