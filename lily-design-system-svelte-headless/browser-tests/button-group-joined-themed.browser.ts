// Joined pressed buttons under every reference theme (tasks.md P96-T66; Roadmaps component tracker, "Joined choices",
// 2026-12-17). A ButtonGroup of aria-pressed buttons is drawn as one joined control: the buttons touch, the pressed one
// differs by more than colour (a bar inside its lower edge), its text is readable on its fill, the focused button sits above its neighbours so its
// ring is not covered, and the joins hold when the set wraps onto two rows.
import { afterEach, expect, test } from "vitest";
import { createRawSnippet, flushSync, mount, unmount } from "svelte";
import ButtonGroup from "../components/ButtonGroup/ButtonGroup.svelte";
import { contrast, rgba } from "./colour";

const themes = import.meta.glob("../../themes/*.css", {
    query: "?raw",
    import: "default",
    eager: true,
}) as Record<string, string>;
const names = Object.keys(themes).sort();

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

function render(path: string, width = "40rem"): HTMLButtonElement[] {
    style = document.createElement("style");
    style.textContent = themes[path];
    document.head.append(style);
    const target = document.createElement("div");
    target.style.inlineSize = width;
    document.body.append(target);
    mounted = mount(ButtonGroup, {
        target,
        props: {
            label: "Show",
            children: createRawSnippet(() => ({
                render: () =>
                    '<button class="button" type="button" aria-pressed="true">Now</button>',
            })),
        },
    });
    flushSync();
    // A raw snippet renders one element: the other buttons join it as siblings, as an #each would render them.
    const group = target.querySelector(".button-group")!;
    for (const words of ["Next", "Later"]) {
        const button = document.createElement("button");
        button.className = "button";
        button.type = "button";
        button.setAttribute("aria-pressed", "false");
        button.textContent = words;
        group.append(button);
    }
    return [...group.querySelectorAll<HTMLButtonElement>("button")];
}

test("every theme is loaded", () => {
    expect(names.length).toBe(74);
});

test.each(names)(
    "%s: pressed buttons join, and the pressed one differs not by colour alone",
    (path) => {
        const [now, next, later] = render(path);
        const a = now.getBoundingClientRect();
        const b = next.getBoundingClientRect();
        const c = later.getBoundingClientRect();
        // Joined: each button starts where the one before ends, overlapping by at most its border.
        expect(Math.abs(b.left - a.right), "first to second").toBeLessThanOrEqual(2);
        expect(Math.abs(c.left - b.right), "second to third").toBeLessThanOrEqual(2);
        const on = getComputedStyle(now);
        const off = getComputedStyle(next);
        expect(on.backgroundColor !== off.backgroundColor || on.color !== off.color).toBe(true);
        expect(on.boxShadow, "a non-colour mark: the bar inside its lower edge").not.toBe(
            off.boxShadow,
        );
        expect(on.boxShadow).toContain("inset");
        expect(on.backgroundImage, "one bar, not a lone button's as well").toBe("none");
        // The inner corners are square; the outer ones are the theme's.
        expect(getComputedStyle(next).borderStartStartRadius).toBe("0px");
    },
);

test.each(names)("%s: the focused button sits above its neighbours", (path) => {
    const [, next] = render(path);
    next.focus({ focusVisible: true } as FocusOptions);
    const z = (el: Element) => Number(getComputedStyle(el).zIndex) || 0;
    const [now, , later] = [...next.parentElement!.querySelectorAll("button")];
    expect(z(next)).toBeGreaterThan(z(now));
    expect(z(next)).toBeGreaterThan(z(later));
});

test.each(gated)("%s: the pressed button's text is at least 4.5:1 on its fill", (slug) => {
    const [now] = render(names.find((n) => n.endsWith(`/${slug}.css`))!);
    const s = getComputedStyle(now);
    expect(
        contrast(rgba(s.color), rgba(s.backgroundColor)),
        `${s.color} on ${s.backgroundColor}`,
    ).toBeGreaterThanOrEqual(4.5);
});

test.each(gated)("%s: on a narrow line the set wraps onto rows, each button whole", (slug) => {
    const buttons = render(
        names.find((n) => n.endsWith(`/${slug}.css`))!,
        "6rem",
    );
    const group = buttons[0].parentElement!;
    for (const button of buttons)
        expect(button.getBoundingClientRect().right).toBeLessThanOrEqual(
            group.getBoundingClientRect().right + 1,
        );
    const rows = new Set(buttons.map((b) => Math.round(b.getBoundingClientRect().top)));
    expect(rows.size).toBeGreaterThan(1);
});
