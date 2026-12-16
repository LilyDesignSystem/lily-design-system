// Inverse header link states (the Roadmaps tracker, 2026-12-16): hover and pressed links kept the page colours, 1.32:1
// and 1.11:1 on the DHCW Light navy band; a focused link that was then hovered went white on its yellow fill, 1:1. Loads the
// real DHCW themes.
import { afterEach, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import css from "../../themes/united-kingdom-national-health-service-wales-dhcw-design-system.css?raw";
import darkCss from "../../themes/united-kingdom-national-health-service-wales-dhcw-design-system-dark.css?raw";

let style: HTMLStyleElement | undefined;
afterEach(() => {
    style?.remove();
    document.body.innerHTML = "";
});

test("an inverse header's link keeps the header link colour on hover; outside the header the theme's hover holds", async () => {
    style = document.createElement("style");
    style.textContent = css;
    document.head.append(style);
    document.body.innerHTML = `
        <header class="header" style="--lily-header-background: rgb(27, 54, 93); --lily-header-color: rgb(255, 255, 255); --lily-header-link-color: rgb(255, 255, 255)">
            <a class="language-link" id="in" href="#x">Cymraeg</a>
        </header>
        <p><a class="language-link" id="out" href="#y">English</a></p>`;
    const inside = document.getElementById("in")!;
    const outside = document.getElementById("out")!;
    const rest = getComputedStyle(outside).color;
    await userEvent.hover(inside);
    expect(getComputedStyle(inside).color).toBe("rgb(255, 255, 255)");
    const root = getComputedStyle(document.documentElement);
    expect(getComputedStyle(inside).getPropertyValue("--lily-link-active").trim()).toBe(
        "rgb(255, 255, 255)",
    );
    expect(getComputedStyle(inside).getPropertyValue("--lily-link-visited").trim()).toBe(
        "rgb(255, 255, 255)",
    );
    await userEvent.hover(outside);
    expect(getComputedStyle(outside).color).not.toBe(rest);
    expect(root.getPropertyValue("--lily-link-hover").trim()).not.toBe("");
    void page;
});

test("a focused inverse header link keeps its focus colours while hovered, in DHCW Light and Dark (1:1 before)", async () => {
    for (const theme of [css, darkCss]) {
        style?.remove();
        style = document.createElement("style");
        style.textContent = theme;
        document.head.append(style);
        document.body.innerHTML = `
            <button id="before">Before</button>
            <header class="header" style="inline-size: 155px; --lily-header-background: rgb(27, 54, 93); --lily-header-color: rgb(255, 255, 255); --lily-header-link-color: rgb(255, 255, 255)">
                <a class="language-link" id="in" href="#x">Newid iaith y dudalen hon i Gymraeg</a>
            </header>`;
        const link = document.getElementById("in")!;
        document.getElementById("before")!.focus();
        // WebKit's Tab skips links by default; after a key press, focus moved by script is keyboard focus in every engine.
        await userEvent.keyboard("{Shift}");
        link.focus();
        expect(document.activeElement).toBe(link);
        expect(link.matches(":focus-visible")).toBe(true);
        const focused = getComputedStyle(link);
        const focusText = focused.color;
        const fill = focused.backgroundColor;
        await userEvent.hover(link);
        expect(link.matches(":focus-visible")).toBe(true);
        const hovered = getComputedStyle(link);
        expect(hovered.color).toBe(focusText);
        expect(hovered.backgroundColor).toBe(fill);
        expect(hovered.color).not.toBe(hovered.backgroundColor);
    }
});
