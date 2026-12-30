import { afterEach, describe, expect, test } from "vitest";

import { ProgressCircle } from "./progress-circle.js";

if (!customElements.get("lily-progress-circle")) {
    customElements.define("lily-progress-circle", ProgressCircle);
}

afterEach(() => {
    document.body.innerHTML = "";
});

function render(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}

describe("ProgressCircle", () => {
    test("carries the base class", () => {
        const host = render('<lily-progress-circle label="Upload"></lily-progress-circle>');

        expect(host.classList.contains("progress-circle")).toBe(true);
    });

    test("has role=progressbar, not the documented but non-existent 'Progress' role", () => {
        const host = render('<lily-progress-circle label="Upload"></lily-progress-circle>');

        expect(host.getAttribute("role")).toBe("progressbar");
    });

    test("uses label as the accessible name", () => {
        const host = render('<lily-progress-circle label="Upload"></lily-progress-circle>');

        expect(host.getAttribute("aria-label")).toBe("Upload");
    });

    test("defaults aria-valuenow/min/max to 0/0/100", () => {
        const host = render('<lily-progress-circle label="Upload"></lily-progress-circle>');

        expect(host.getAttribute("aria-valuenow")).toBe("0");
        expect(host.getAttribute("aria-valuemin")).toBe("0");
        expect(host.getAttribute("aria-valuemax")).toBe("100");
    });

    test("honours an explicit value/min/max", () => {
        const host = render(
            '<lily-progress-circle label="Upload" value="75" min="0" max="100"></lily-progress-circle>',
        );

        expect(host.getAttribute("aria-valuenow")).toBe("75");
    });

    test("keeps optional inner content (e.g. percentage text) in place", () => {
        const host = render(
            '<lily-progress-circle label="Upload" value="75"><span>75%</span></lily-progress-circle>',
        );

        expect(host.querySelector("span")?.textContent).toBe("75%");
    });

    test("appends the consumer's class onto the base class", () => {
        const host = render(
            '<lily-progress-circle label="Upload" class="my-progress"></lily-progress-circle>',
        );

        expect(host.getAttribute("class")).toBe("progress-circle my-progress");
    });

    test("shows a change to its attributes after it is mounted (P50-T28)", async () => {
        document.body.innerHTML = `<lily-progress-circle label="Upload" value="10"></lily-progress-circle>`;
        const el = document.querySelector("lily-progress-circle")!;
        el.setAttribute("value", "75");
        el.setAttribute("min", "5");
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(el.getAttribute("aria-valuenow")).toBe("75");
        expect(el.getAttribute("aria-valuemin")).toBe("5");
    });
});

test("--progress is how far through the range, the caller's style is kept, and no number removes it", async () => {
    document.body.innerHTML =
        '<lily-progress-circle label="Profile" value="4" max="6" style="color: red"></lily-progress-circle>';
    const ring = document.body.firstElementChild as HTMLElement;
    expect(ring.style.getPropertyValue("--progress")).toBe("66.6667");
    expect(ring.style.color).toBe("red");
    ring.setAttribute("value", "unknown");
    await Promise.resolve(); // a LiveElement applies changes in a microtask
    expect(ring.style.getPropertyValue("--progress")).toBe("");
});
