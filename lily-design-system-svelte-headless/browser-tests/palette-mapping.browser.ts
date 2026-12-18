// An app's own colour variables mapped onto a Lily theme (docs/patterns/palette, tasks.md P85-T18). The mapping under test is
// the one printed in the page, so a name that changes there or in the themes fails here.
import { afterEach, expect, test } from "vitest";
import pattern from "../../docs/patterns/palette/index.md?raw";
import light from "../../themes/united-kingdom-national-health-service-wales-dhcw-design-system.css?raw";
import dark from "../../themes/united-kingdom-national-health-service-wales-dhcw-design-system-dark.css?raw";
import { contrast, over, rgba, type RGBA } from "./colour";

const LIGHT = "united-kingdom-national-health-service-wales-dhcw-design-system";
const DARK = `${LIGHT}-dark`;
const mapping = pattern.match(/\/\* Stylesheet \*\/([\s\S]*?)\/\* End of stylesheet \*\//)![1];
const names = [...mapping.matchAll(/^ *(--app-[a-z-]+):/gm)].map((match) => match[1]);
const root = document.documentElement;

afterEach(() => {
    document.head.querySelectorAll("style[data-test]").forEach((style) => style.remove());
    root.removeAttribute("data-theme");
    document.body.innerHTML = "";
});

function load(...sheets: string[]) {
    document.head.querySelectorAll("style[data-test]").forEach((style) => style.remove());
    for (const css of sheets) {
        const style = document.head.appendChild(document.createElement("style"));
        style.dataset.test = "";
        style.textContent = css;
    }
}

/** Each of the app's variables, resolved to a colour through an element that uses it. */
function colours(theme: string): Record<string, RGBA> {
    root.dataset.theme = theme;
    const probe = document.body.appendChild(document.createElement("span"));
    const found = names.map((name) => {
        probe.style.color = "";
        probe.style.color = `var(${name}, rgb(1 2 3))`;
        return [name, rgba(getComputedStyle(probe).color)];
    });
    probe.remove();
    return Object.fromEntries(found);
}

test.each([
    ["light imported first", [light, dark]],
    ["dark imported first", [dark, light]],
])("every variable follows the switch, both ways: %s", (_, sheets) => {
    load(light, mapping);
    const inLight = colours(LIGHT);
    load(dark, mapping);
    const inDark = colours(DARK);
    expect(names.length).toBeGreaterThan(8);
    for (const name of names) {
        // Not the fallback, which a misspelt name would give.
        expect(inLight[name].join(), name).not.toBe("1,2,3,255");
        expect(inDark[name].join(), name).not.toBe("1,2,3,255");
    }
    for (const name of ["--app-page", "--app-text", "--app-link", "--app-primary"])
        expect(inLight[name], name).not.toEqual(inDark[name]);
    load(...sheets, mapping);
    for (const [theme, expected] of [
        [LIGHT, inLight],
        [DARK, inDark],
        [LIGHT, inLight],
    ] as const)
        expect(colours(theme)).toEqual(expected);
});

test.each([LIGHT, DARK])("%s: text, links, edges and focus can be seen", (theme) => {
    load(light, dark, mapping);
    const c = colours(theme);
    const on = (name: string, ground: RGBA) => contrast(over(c[name], ground), ground);
    for (const ground of [c["--app-page"], c["--app-surface"]]) {
        for (const text of ["--app-text", "--app-text-muted", "--app-link", "--app-error-text"])
            expect(on(text, ground), text).toBeGreaterThanOrEqual(4.5);
        expect(on("--app-control-border", ground)).toBeGreaterThanOrEqual(3);
        expect(
            Math.max(on("--app-focus", ground), on("--app-focus-inner", ground)),
        ).toBeGreaterThanOrEqual(3);
    }
    expect(on("--app-on-primary", c["--app-primary"])).toBeGreaterThanOrEqual(4.5);
});
