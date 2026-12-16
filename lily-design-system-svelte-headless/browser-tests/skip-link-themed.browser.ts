// The skip link in every reference theme (tasks.md P93-T7): hidden off screen until focused, then fully on screen at the
// inline start (the right in right-to-left); Enter moves focus to <main> with no script; and under forced colours the
// focused link is drawn with a visible outline and text that stands apart from its background (Chromium emulation).
import { afterAll, afterEach, beforeEach, expect, test } from "vitest";
import { cdp, server, userEvent } from "vitest/browser";

const themes = import.meta.glob("../../themes/*.css", {
    query: "?raw",
    import: "default",
    eager: true,
}) as Record<string, string>;
const names = Object.keys(themes).sort();
const chromium = server.browser === "chromium";

let style: HTMLStyleElement | undefined;
beforeEach(() => {
    location.hash = "";
});
afterEach(async () => {
    style?.remove();
    document.body.innerHTML = "";
    document.documentElement.removeAttribute("dir");
    if (chromium) await cdp().send("Emulation.setEmulatedMedia", { features: [] });
});
afterAll(() => {
    location.hash = "";
});

function page(path: string, dir: "ltr" | "rtl" = "ltr") {
    style = document.createElement("style");
    style.textContent = themes[path];
    document.head.append(style);
    document.documentElement.setAttribute("dir", dir);
    document.body.innerHTML = `
        <a class="skip-link" href="#main-content">Skip to main content</a>
        <header><a href="/">Home</a></header>
        <main id="main-content" tabindex="-1"><h1>Title</h1></main>`;
    return {
        link: document.querySelector<HTMLAnchorElement>(".skip-link")!,
        main: document.querySelector<HTMLElement>("main")!,
    };
}

async function tabToLink(link: HTMLElement) {
    document.body.focus();
    await userEvent.keyboard("{Shift}");
    link.focus();
    expect(link.matches(":focus-visible")).toBe(true);
}

const onScreen = (el: Element) => {
    const r = el.getBoundingClientRect();
    return (
        r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth && r.width > 0
    );
};

test.each(names)(
    "%s: off screen at rest, on screen when focused; Enter goes to main",
    async (path) => {
        const { link, main } = page(path);
        expect(link.getBoundingClientRect().bottom).toBeLessThanOrEqual(0);
        await tabToLink(link);
        expect(onScreen(link)).toBe(true);
        await userEvent.keyboard("{Enter}");
        await expect.poll(() => document.activeElement).toBe(main);
    },
);

test.each(names)("%s: right to left, the focused link is at the inline start", async (path) => {
    const { link } = page(path, "rtl");
    await tabToLink(link);
    expect(onScreen(link)).toBe(true);
    const r = link.getBoundingClientRect();
    expect(innerWidth - r.right).toBeLessThan(r.left);
});

test.skipIf(!chromium).each(names)(
    "%s: forced colours, the focused link is outlined and readable",
    async (path) => {
        await cdp().send("Emulation.setEmulatedMedia", {
            features: [{ name: "forced-colors", value: "active" }],
        });
        const { link } = page(path);
        await tabToLink(link);
        expect(onScreen(link)).toBe(true);
        const s = getComputedStyle(link);
        expect(s.outlineStyle).not.toBe("none");
        expect(parseFloat(s.outlineWidth)).toBeGreaterThanOrEqual(2);
        expect(s.color).not.toBe(s.backgroundColor);
    },
);
