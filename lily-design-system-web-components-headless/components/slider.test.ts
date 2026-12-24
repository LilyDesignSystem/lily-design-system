import { afterEach, describe, expect, test, vi } from "vitest";

import { Slider } from "./slider.js";

if (!customElements.get("lily-slider")) {
    customElements.define("lily-slider", Slider);
}

afterEach(() => {
    document.body.innerHTML = "";
});

function render(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}

describe("Slider", () => {
    test("carries the base class", () => {
        const host = render('<lily-slider label="Volume"></lily-slider>');

        expect(host.classList.contains("slider")).toBe(true);
    });

    test("has role=slider, not a native input type=range", () => {
        const host = render('<lily-slider label="Volume"></lily-slider>');

        expect(host.getAttribute("role")).toBe("slider");
        expect(host.querySelector("input")).toBeNull();
    });

    test("uses label as the accessible name", () => {
        const host = render('<lily-slider label="Volume"></lily-slider>');

        expect(host.getAttribute("aria-label")).toBe("Volume");
    });

    test("defaults value/min/max to 50/0/100", () => {
        const host = render('<lily-slider label="Volume"></lily-slider>');

        expect(host.getAttribute("aria-valuenow")).toBe("50");
        expect(host.getAttribute("aria-valuemin")).toBe("0");
        expect(host.getAttribute("aria-valuemax")).toBe("100");
    });

    test("is keyboard-focusable via tabindex=0", () => {
        const host = render('<lily-slider label="Volume"></lily-slider>');

        expect(host.tabIndex).toBe(0);
    });

    test("ArrowRight increases the value by one step and dispatches lily-change", () => {
        const host = render(
            '<lily-slider label="Volume" value="50" step="5"></lily-slider>',
        ) as unknown as Slider;
        const handler = vi.fn();
        host.addEventListener("lily-change", handler);

        host.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));

        expect(host.value).toBe(55);
        expect(host.getAttribute("aria-valuenow")).toBe("55");
        expect(handler).toHaveBeenCalled();
    });

    test("ArrowLeft decreases the value by one step", () => {
        const host = render(
            '<lily-slider label="Volume" value="50" step="5"></lily-slider>',
        ) as unknown as Slider;

        host.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));

        expect(host.value).toBe(45);
    });

    test("Home jumps to min, End jumps to max", () => {
        const host = render(
            '<lily-slider label="Volume" value="50" min="0" max="100"></lily-slider>',
        ) as unknown as Slider;

        host.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
        expect(host.value).toBe(0);

        host.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
        expect(host.value).toBe(100);
    });

    test("clamps the value to min/max", () => {
        const host = render(
            '<lily-slider label="Volume" value="98" step="10" max="100"></lily-slider>',
        ) as unknown as Slider;

        host.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));

        expect(host.value).toBe(100);
    });

    test("disabled prevents keyboard adjustment and sets aria-disabled + tabindex=-1", () => {
        const host = render(
            '<lily-slider label="Volume" value="50" disabled></lily-slider>',
        ) as unknown as Slider;

        expect(host.getAttribute("aria-disabled")).toBe("true");
        expect(host.tabIndex).toBe(-1);

        host.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
        expect(host.value).toBe(50);
    });
});

describe("Slider in right-to-left", () => {
    // The horizontal arrows swap where the computed direction is rtl (tasks.md P68-T1).
    test("swaps the left and right arrows", () => {
        const fire = (el: Element, key: string) =>
            el.dispatchEvent(
                new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
            );
        document.body.innerHTML = '<lily-slider label="Volume"></lily-slider>';
        const el = document.body.firstElementChild as HTMLElement;
        el.style.direction = "rtl";
        const start = Number(el.getAttribute("aria-valuenow"));
        fire(el, "ArrowLeft");
        const left = Number(el.getAttribute("aria-valuenow"));
        expect(left).toBeGreaterThan(start);
        fire(el, "ArrowRight");
        expect(Number(el.getAttribute("aria-valuenow"))).toBe(start);
    });
});

test("the accessible scale follows live limits, including invalid and inverted values", () => {
    const host = render(
        '<lily-slider label="Speed" min="120" max="90" value="150"></lily-slider>',
    ) as Slider;
    const read = () => ["min", "max", "now"].map((k) => host.getAttribute("aria-value" + k));
    expect(read()).toEqual(["120", "120", "120"]);
    expect(host.value).toBe(120);
    host.setAttribute("min", "bad");
    host.setAttribute("max", "Infinity");
    host.value = NaN;
    expect(read()).toEqual(["0", "100", "50"]);
    host.setAttribute("min", "-30");
    host.setAttribute("max", "20");
    expect(host.value).toBe(20);
    host.removeAttribute("label");
    expect(host.hasAttribute("aria-label")).toBe(false);
});

test("pages and arrows report only changed positions and ignore cancelled or nested keys", () => {
    const host = render(
        '<lily-slider label="Speed" value="0.2" step="0.1" max="2" tabindex="3"><button></button></lily-slider>',
    ) as Slider;
    const edits: number[] = [];
    host.addEventListener("lily-change", (event) =>
        edits.push((event as CustomEvent).detail.value),
    );
    const key = (key: string, target: Element = host, options: KeyboardEventInit = {}) =>
        target.dispatchEvent(
            new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...options }),
        );
    expect(key("End", host.querySelector("button")!)).toBe(true);
    expect(key("ArrowUp", host, { isComposing: true })).toBe(true);
    host.addEventListener("keydown", (event) => event.preventDefault(), {
        capture: true,
        once: true,
    });
    key("End");
    expect(edits).toEqual([]);
    key("ArrowUp");
    key("PageUp");
    key("PageDown");
    key("Home");
    expect(key("ArrowLeft")).toBe(false);
    expect(edits).toEqual([0.3, 1.3, 0.3, 0]);
    host.setAttribute("aria-disabled", "true");
    host.setAttribute("disabled", "");
    host.removeAttribute("disabled");
    expect(host.tabIndex).toBe(-1);
    expect(key("End")).toBe(true);
    host.removeAttribute("aria-disabled");
    expect(host.tabIndex).toBe(3);
    host.setAttribute("step", "0");
    key("ArrowUp");
    expect(host.value).toBe(1);
    host.remove();
    expect(key("Home")).toBe(true);
    document.body.append(host);
    key("Home");
    expect(edits).toEqual([0.3, 1.3, 0.3, 0, 1, 0]);
});

test("preserves a caller's tab order across an initially disabled upgrade and later changes", () => {
    const host = render('<lily-slider disabled aria-label="Speed" tabindex="2"></lily-slider>');
    expect(host.tabIndex).toBe(-1);
    host.removeAttribute("disabled");
    expect(host.tabIndex).toBe(2);
    host.setAttribute("disabled", "");
    host.tabIndex = 4;
    expect(host.tabIndex).toBe(-1);
    host.removeAttribute("disabled");
    expect(host.tabIndex).toBe(4);
    host.className = "wide";
    expect(host.className).toBe("slider wide");
    expect(host.getAttribute("aria-label")).toBe("Speed");
});
