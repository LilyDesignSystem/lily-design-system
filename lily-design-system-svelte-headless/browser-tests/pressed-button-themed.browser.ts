// A lone pressed button in every reference theme (tasks.md P92-T5): the state is shown by a bar along its lower edge as well
// as by its fill, because in 15 themes the pressed and unpressed fills are under 3:1 (WCAG 1.4.1). The bar stays while the
// button has keyboard focus, in themes that draw focus with a background or a shadow too.
import { afterEach, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { contrast, pixels, type RGBA } from "./colour";

const themes = import.meta.glob("../../themes/*.css", {
    query: "?raw",
    import: "default",
    eager: true,
}) as Record<string, string>;
const names = Object.keys(themes).sort();

let style: HTMLStyleElement | undefined;
afterEach(() => {
    style?.remove();
    document.body.innerHTML = "";
});

function render(path: string) {
    style = document.createElement("style");
    // No transition: a colour read on the first frame would be the old one.
    style.textContent = themes[path] + "\n* { transition: none !important; }";
    document.head.append(style);
    document.documentElement.dataset.theme = path.split("/").pop()!.replace(".css", "");
    document.body.innerHTML = ["toggle-button", "button", "icon-button"]
        .map(
            (name) =>
                `<p><button type="button" class="${name}" id="${name}-on" aria-pressed="true">Bold</button>
                <button type="button" class="${name}" id="${name}-off" aria-pressed="false">Bold</button></p>`,
        )
        .join("");
    return (id: string) => document.getElementById(id)!;
}

const barred = (el: Element) => {
    const s = getComputedStyle(el);
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize); // 14px in one theme
    return (
        s.backgroundImage.startsWith("linear-gradient") &&
        s.backgroundSize === `100% ${0.1875 * rem}px`
    );
};

test("every theme is loaded", () => {
    expect(names.length).toBe(74);
});

test.each(names)("%s: a pressed button has the bar, an unpressed one does not", async (path) => {
    const at = render(path);
    for (const name of ["toggle-button", "button", "icon-button"]) {
        expect(barred(at(`${name}-on`)), `${name} pressed`).toBe(true);
        expect(barred(at(`${name}-off`)), `${name} not pressed`).toBe(false);
    }
    await userEvent.keyboard("{Shift}");
    at("toggle-button-on").focus();
    expect(at("toggle-button-on").matches(":focus-visible")).toBe(true);
    expect(barred(at("toggle-button-on")), "pressed and focused").toBe(true);
});

// The themes whose two fills are closest, and the two Lily gates on contrast.
test.each(["retro", "cyberpunk", "cupcake", "light", "dark"])(
    "%s: the bar is really drawn, and stands out from the fill",
    async (slug) => {
        const button = render(names.find((n) => n.endsWith(`/${slug}.css`))!)("toggle-button-on");
        const box = button.getBoundingClientRect();
        const border = parseFloat(getComputedStyle(button).borderBottomWidth);
        const middle = box.left + box.width / 2 - 2;
        // The commonest pixel in a small patch at the bottom, and in one above the text.
        const patch = async (top: number) => {
            const counts = new Map<string, number>();
            for (const p of await pixels(button, new DOMRect(middle, top, 4, 1)))
                counts.set(p.join(","), (counts.get(p.join(",")) ?? 0) + 1);
            return [...counts]
                .sort((a, b) => b[1] - a[1])[0][0]
                .split(",")
                .map(Number) as RGBA;
        };
        const bar = await patch(box.bottom - border - 2);
        const fill = await patch(box.top + border + 2);
        expect(contrast(bar, fill), `${bar} on ${fill}`).toBeGreaterThanOrEqual(3);
    },
);
