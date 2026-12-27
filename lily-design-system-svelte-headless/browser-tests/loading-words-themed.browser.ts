// The words in a `loading` or `progress-spinner` region stay readable in every reference theme (tasks.md P92-T3c): the themes
// draw the turning ring beside them. They were inside the ring's own 1.5rem box, so the words were squeezed and turned with it.
import { afterEach, expect, test } from "vitest";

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

const load = (path: string, html: string) => {
    style = document.createElement("style");
    style.textContent = themes[path];
    document.head.append(style);
    document.body.innerHTML = html;
    return [...document.body.querySelectorAll<HTMLElement>(".loading, .progress-spinner")];
};
const ring = (el: Element) => getComputedStyle(el, "::before");

test.each(names)("%s: words sit beside the ring and do not turn", (path) => {
    const regions = load(
        path,
        `<div class="progress-spinner" role="status"><span>Saving your appointment</span></div>
        <div class="loading" role="status">Loading your appointments</div>`,
    );
    for (const region of regions) {
        expect(getComputedStyle(region).animationName).toBe("none");
        const words = document.createRange();
        words.selectNodeContents(region);
        const text = words.getBoundingClientRect();
        const box = region.getBoundingClientRect();
        expect(text.right).toBeLessThanOrEqual(box.right + 1);
        expect(text.height).toBeLessThan(
            2 * parseFloat(getComputedStyle(region).lineHeight || "24"),
        );
        expect(ring(region).animationName).toBe("lily-spin");
        expect(parseFloat(ring(region).width)).toBeGreaterThan(0);
    }
});

test.each(names)("%s: an empty or hidden-text spinner is still just the ring", (path) => {
    const regions = load(
        path,
        `<div class="progress-spinner" role="status"></div>
        <div class="progress-spinner" role="status"><span class="screen-reader-span">Loading</span></div>`,
    );
    for (const region of regions) {
        const box = region.getBoundingClientRect();
        const border = 2 * parseFloat(ring(region).borderTopWidth);
        expect(box.width).toBeCloseTo(parseFloat(ring(region).width) + border, 0);
        expect(box.height).toBeCloseTo(parseFloat(ring(region).height) + border, 0);
        expect(box.width).toBeGreaterThan(0);
    }
});

test.each(names)("%s: an adopter's own decorative shape replaces the ring", (path) => {
    const [region] = load(
        path,
        `<div class="loading" role="status"><svg aria-hidden="true" width="16" height="16"></svg><span>Uploading</span></div>`,
    );
    expect(ring(region).content).toBe("none");
});

test.each(names)("%s: the ring stops when motion is reduced", (path) => {
    document.documentElement.dataset.motion = "reduce";
    try {
        const [region] = load(path, `<div class="loading" role="status">Loading</div>`);
        expect(parseFloat(ring(region).animationDuration)).toBeLessThan(0.01);
    } finally {
        delete document.documentElement.dataset.motion;
    }
});
