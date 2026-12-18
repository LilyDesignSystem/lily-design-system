// Ranked buttons and success text in every theme (tasks.md P96-T71). `data-variant="secondary"` and `"warning"` were drawn
// only by the NHS Wales themes; in the other 70 a Cancel or a Delete looked the same as the primary button. Success text
// used the success fill's colour, 1.96:1 in the light theme.
import { afterEach, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { contrast, rgba } from "./colour";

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

const canvas = document.createElement("canvas");
canvas.width = canvas.height = 1;
const ink = canvas.getContext("2d", { willReadFrequently: true })!;
/** A computed colour as the sRGB the screen shows, whatever notation the engine returns. */
function shown(colour: string) {
    ink.clearRect(0, 0, 1, 1);
    ink.fillStyle = colour;
    ink.fillRect(0, 0, 1, 1);
    const [r, g, b] = ink.getImageData(0, 0, 1, 1).data;
    return rgba(`rgb(${r}, ${g}, ${b})`);
}

function load(path: string) {
    style = document.createElement("style");
    style.textContent = themes[path] + "\n* { transition: none !important; }";
    document.head.append(style);
    document.body.innerHTML = `
        <button class="button" id="primary">Save</button>
        <button class="button" id="secondary" data-variant="secondary">Cancel</button>
        <button class="button" id="warning" data-variant="warning">Delete</button>
        <button class="button" id="pressed" data-variant="secondary" aria-pressed="true">Bold</button>
        <ul class="validation-list"><li class="validation-list-item" data-status="passed" id="passed">At least 8 characters</li></ul>
        <p id="page" style="background: var(--color-base-100)">Page</p>`;
}
const css = (id: string) => getComputedStyle(document.getElementById(id)!);
const fill = (id: string) => shown(css(id).backgroundColor);
const label = (id: string) => contrast(shown(css(id).color), fill(id));

test("every theme is loaded", () => {
    expect(names.length).toBe(74);
});

test.each(names)(
    "%s: primary, secondary and warning buttons differ, and every label reads",
    (path) => {
        load(path);
        expect(fill("secondary"), "secondary").not.toEqual(fill("primary"));
        expect(fill("warning"), "warning").not.toEqual(fill("secondary"));
        expect([fill("warning"), shown(css("warning").color)], "warning and primary").not.toEqual([
            fill("primary"),
            shown(css("primary").color),
        ]);
        expect(css("secondary").borderTopStyle).toBe("solid");
        expect(parseFloat(css("secondary").borderTopWidth)).toBeGreaterThan(0);
        // A pressed secondary button still looks pressed.
        expect(fill("pressed"), "pressed").not.toEqual(fill("secondary"));
        for (const id of ["secondary", "warning"])
            expect(label(id), id).toBeGreaterThanOrEqual(4.5);
    },
);

test.each(names)("%s: success text reads on the page", (path) => {
    load(path);
    expect(contrast(shown(css("passed").color), fill("page"))).toBeGreaterThanOrEqual(4.5);
});

// Hover, in the gated themes and two public-sector ones; the rules are the same in the rest.
test.each(
    names.filter((n) =>
        /\/(light|dark|united-kingdom-government-digital-service|united-states-web-design-system)\.css$/.test(
            n,
        ),
    ),
)("%s: a hovered secondary or warning button keeps its rank and its label reads", async (path) => {
    load(path);
    for (const id of ["secondary", "warning"]) {
        await userEvent.hover(document.getElementById(id)!);
        expect(label(id), id).toBeGreaterThanOrEqual(4.5);
        expect(fill(id), id).not.toEqual(fill("primary"));
    }
});
