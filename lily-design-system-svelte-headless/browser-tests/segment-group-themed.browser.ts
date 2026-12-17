// A segment group under every reference theme (the Roadmaps tracker, 2026-12-17). SegmentGroupItem is a radio
// (role="radio", aria-checked), so the themes' selected-segment rule must match [aria-checked="true"] as well as
// [aria-pressed] and [aria-selected]: the checked segment looks different from the others, not by colour alone, and its
// text is readable on its fill.
import { afterEach, expect, test } from "vitest";
import { createRawSnippet, flushSync, mount, unmount } from "svelte";
import SegmentGroup from "../components/SegmentGroup/SegmentGroup.svelte";

const themes = import.meta.glob("../../themes/*.css", {
    query: "?raw",
    import: "default",
    eager: true,
}) as Record<string, string>;
const names = Object.keys(themes).sort();

// The themes whose colour pairs bin/check-theme --contrast gates, and the two DHCW themes the tracker uses.
const gated = [
    "light",
    "dark",
    "united-kingdom-national-health-service-wales-dhcw-design-system",
    "united-kingdom-national-health-service-wales-dhcw-design-system-dark",
];

let mounted: Record<string, unknown> | undefined;
let style: HTMLStyleElement | undefined;
afterEach(() => {
    if (mounted) unmount(mounted);
    mounted = undefined;
    style?.remove();
    document.body.innerHTML = "";
});

// Any CSS colour (oklch, color-mix, ...) as sRGB, through a canvas.
function rgba(color: string): [number, number, number, number] {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const context = canvas.getContext("2d", { willReadFrequently: true })!;
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a];
}

function luminance([r, g, b]: number[]): number {
    const [lr, lg, lb] = [r, g, b].map((v) => {
        const c = v / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

function contrast(a: number[], b: number[]): number {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
}

function render(path: string): [HTMLElement, HTMLElement] {
    style = document.createElement("style");
    style.textContent = themes[path];
    document.head.append(style);
    const target = document.createElement("div");
    document.body.append(target);
    mounted = mount(SegmentGroup, {
        target,
        props: {
            label: "View",
            children: createRawSnippet(() => ({
                render: () =>
                    '<div><button class="segment-group-item" role="radio" aria-checked="true" tabindex="0">Grid</button>' +
                    '<button class="segment-group-item" role="radio" aria-checked="false" tabindex="-1">List</button></div>',
            })),
        },
    });
    flushSync();
    const [checked, unchecked] = target.querySelectorAll<HTMLElement>(".segment-group-item");
    return [checked, unchecked];
}

test("every theme is loaded", () => {
    expect(names.length).toBe(74);
});

test.each(names)(
    "%s: the checked segment differs from the unchecked one, not by colour alone",
    (path) => {
        const [checked, unchecked] = render(path);
        const on = getComputedStyle(checked);
        const off = getComputedStyle(unchecked);
        const colours = on.backgroundColor !== off.backgroundColor || on.color !== off.color;
        expect(
            colours,
            `checked ${on.backgroundColor} / ${on.color}; unchecked ${off.backgroundColor} / ${off.color}`,
        ).toBe(true);
        expect(on.fontWeight, "a non-colour mark: the checked segment's weight").not.toBe(
            off.fontWeight,
        );
    },
);

test.each(gated)("%s: the checked segment's text is at least 4.5:1 on its fill", (slug) => {
    const path = names.find((n) => n.endsWith(`/${slug}.css`))!;
    expect(path).toBeDefined();
    const [checked] = render(path);
    const on = getComputedStyle(checked);
    const background = rgba(on.backgroundColor);
    expect(background[3], `checked fill ${on.backgroundColor} is opaque`).toBe(255);
    const ratio = contrast(rgba(on.color), background);
    expect(ratio, `${on.color} on ${on.backgroundColor}`).toBeGreaterThanOrEqual(4.5);
});
