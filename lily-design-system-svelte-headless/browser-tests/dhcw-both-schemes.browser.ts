// Both NHS Wales DHCW colour schemes loaded at once (tasks.md P96-T62; Roadmaps tracker, "Colour selection with both
// token entries", 2026-12-17). An app that offers Light and Dark imports both stylesheets and switches data-theme on
// the root. Every colour role must then follow the selected scheme, whatever the import order: before the fix, 23 of
// these 25 roles (the tags, success text, statistic and details summary) followed the last stylesheet imported.
import { afterEach, expect, test } from "vitest";

const themes = import.meta.glob(
    "../../themes/united-kingdom-national-health-service-wales-dhcw-design-system*.css",
    {
        query: "?raw",
        import: "default",
        eager: true,
    },
) as Record<string, string>;

const LIGHT = "united-kingdom-national-health-service-wales-dhcw-design-system";
const DARK = `${LIGHT}-dark`;
const css = (slug: string) => themes[`../../themes/${slug}.css`];

const tags = [
    "white",
    "grey",
    "green",
    "aqua-green",
    "blue",
    "purple",
    "pink",
    "red",
    "orange",
    "yellow",
];
const roles = [
    "--lily-surface",
    "--lily-text",
    "--lily-success-text",
    "--lily-statistic-color",
    "--lily-details-summary-color",
    ...tags.flatMap((tag) => [`--lily-tag-${tag}-fill`, `--lily-tag-${tag}-ink`]),
];

afterEach(() => {
    document.head.querySelectorAll("style[data-test]").forEach((s) => s.remove());
    document.documentElement.removeAttribute("data-theme");
    document.body.innerHTML = "";
});

function load(...slugs: string[]) {
    document.head.querySelectorAll("style[data-test]").forEach((s) => s.remove());
    for (const slug of slugs) {
        const style = document.createElement("style");
        style.dataset.test = slug;
        style.textContent = css(slug);
        document.head.append(style);
    }
}

// Each role resolved to a colour, through an element's color, so serialisation differences do not matter.
function resolve(): Record<string, string> {
    const probe = document.createElement("span");
    document.body.append(probe);
    const out: Record<string, string> = {};
    for (const role of roles) {
        probe.style.color = `var(${role})`;
        out[role] = getComputedStyle(probe).color;
    }
    probe.remove();
    return out;
}

function alone(slug: string): Record<string, string> {
    load(slug);
    document.documentElement.dataset.theme = slug;
    return resolve();
}

test("both DHCW schemes are found, and they differ in every role but none", () => {
    expect(css(LIGHT)).toBeTruthy();
    expect(css(DARK)).toBeTruthy();
    const light = alone(LIGHT);
    const dark = alone(DARK);
    const differ = roles.filter((role) => light[role] !== dark[role]);
    // The test would prove nothing if the schemes agreed: at least the 23 roles of the tracker differ.
    expect(differ.length).toBeGreaterThanOrEqual(23);
});

test.each([
    ["Dark then Light", [DARK, LIGHT]],
    ["Light then Dark", [LIGHT, DARK]],
])("%s: every role follows the selected scheme, switched both ways", (_, order) => {
    const expected: Record<string, Record<string, string>> = {
        [LIGHT]: alone(LIGHT),
        [DARK]: alone(DARK),
    };
    load(...order);
    for (const slug of [LIGHT, DARK, LIGHT]) {
        document.documentElement.dataset.theme = slug;
        const got = resolve();
        const mismatches = roles.filter((role) => got[role] !== expected[slug][role]);
        expect(mismatches, `${slug} selected`).toEqual([]);
    }
});

test("a rendered tag takes the selected scheme's fill and ink before and after a switch", () => {
    load(DARK, LIGHT);
    const tag = document.createElement("strong");
    tag.className = "tag";
    tag.dataset.tone = "green";
    tag.textContent = "Live";
    document.body.append(tag);
    const looks = (slug: string) => {
        document.documentElement.dataset.theme = slug;
        const s = getComputedStyle(tag);
        return [s.backgroundColor, s.color];
    };
    const light = looks(LIGHT);
    const dark = looks(DARK);
    expect(dark).not.toEqual(light);
    expect(looks(LIGHT)).toEqual(light);
    expect(looks(DARK)).toEqual(dark);
});
