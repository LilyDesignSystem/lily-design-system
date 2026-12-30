// Link-styled buttons (<a class="button">) keep their button text contrast across all 74 themes,
// both inside .hero banners and when an app styles bare <a> links in @layer reset or with :not(.button).
import { afterEach, expect, test } from "vitest";
import { contrast, rgba } from "./colour";

const themes = import.meta.glob("../../themes/*.css", {
    query: "?raw",
    import: "default",
    eager: true,
}) as Record<string, string>;
const names = Object.keys(themes).sort();

let style: HTMLStyleElement | undefined;
let appStyle: HTMLStyleElement | undefined;
afterEach(() => {
    style?.remove();
    appStyle?.remove();
    document.body.innerHTML = "";
});

const canvas = document.createElement("canvas");
canvas.width = canvas.height = 1;
const ink = canvas.getContext("2d", { willReadFrequently: true })!;
function shown(colour: string) {
    ink.clearRect(0, 0, 1, 1);
    ink.fillStyle = colour;
    ink.fillRect(0, 0, 1, 1);
    const [r, g, b] = ink.getImageData(0, 0, 1, 1).data;
    return rgba(`rgb(${r}, ${g}, ${b})`);
}

const css = (id: string) => getComputedStyle(document.getElementById(id)!);
const labelContrast = (id: string) =>
    contrast(shown(css(id).color), shown(css(id).backgroundColor));

test("every theme is loaded", () => {
    expect(names.length).toBe(74);
});

test.each(
    names.filter((n) =>
        /\/(light|dark|united-kingdom-government-digital-service|united-kingdom-national-health-service-wales-dhcw-design-system)\.css$/.test(
            n,
        ),
    ),
)(
    "%s: <a class='button'> keeps button contrast with layered base links and inside .hero",
    (path) => {
        appStyle = document.createElement("style");
        appStyle.textContent = `@layer reset, lily-theme-default, lily-theme-selected, lily;
        @layer reset { a { color: var(--lily-link); } }`;
        document.head.append(appStyle);

        style = document.createElement("style");
        style.textContent = themes[path] + "\n* { transition: none !important; }";
        document.head.append(style);

        document.body.innerHTML = `
        <a class="button" id="primary" href="#go">Continue</a>
        <a class="button" id="secondary" data-variant="secondary" href="#cancel">Cancel</a>
        <a class="button" id="warning" data-variant="warning" href="#delete">Delete</a>
        <section class="hero">
            <h1>Welcome</h1>
            <a class="button" id="hero-secondary" data-variant="secondary" href="#start">Get started</a>
            <a id="hero-link" href="#more">Learn more</a>
        </section>`;

        for (const id of ["primary", "secondary", "warning", "hero-secondary"]) {
            expect(labelContrast(id), id).toBeGreaterThanOrEqual(4.5);
            expect(css(id).textDecorationLine, id).toBe("none");
        }
        expect(css("hero-link").textDecorationLine).toBe("underline");
    },
);
