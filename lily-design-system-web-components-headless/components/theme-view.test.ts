import { afterEach, describe, expect, test } from "vitest";

import { ThemeView } from "./theme-view.js";

if (!customElements.get("lily-theme-view")) {
    customElements.define("lily-theme-view", ThemeView);
}

afterEach(() => {
    document.body.innerHTML = "";
});

function render(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}

describe("ThemeView", () => {
    test("renders a native span with the base class", () => {
        const host = render(
            '<lily-theme-view label="Current theme" value="dark"></lily-theme-view>',
        );

        const span = host.querySelector("span") as HTMLSpanElement;
        expect(span.classList.contains("theme-view")).toBe(true);
    });

    test("uses label as the accessible name", () => {
        const host = render(
            '<lily-theme-view label="Current theme" value="dark"></lily-theme-view>',
        );

        expect(
            host
                .querySelector("span .screen-reader-span")
                ?.textContent?.replace(
                    host
                        .querySelector("span .screen-reader-span")
                        ?.querySelector(".screen-reader-span")?.textContent ?? "",
                    "",
                ),
        ).toBe(`${"Current theme"}\u00a0`);
        expect(host.querySelector("span")!.hasAttribute("aria-label")).toBe(false);
    });

    test("renders value as the text content", () => {
        const host = render(
            '<lily-theme-view label="Current theme" value="dark"></lily-theme-view>',
        );

        expect(
            host
                .querySelector("span")!
                .textContent?.replace(
                    host.querySelector("span")!.querySelector(".screen-reader-span")?.textContent ??
                        "",
                    "",
                ),
        ).toBe("dark");
    });

    test("passes through rest attributes onto the span", () => {
        const host = render(
            '<lily-theme-view label="Current theme" value="dark" data-testid="theme-view-1"></lily-theme-view>',
        );

        expect(host.querySelector("span")!.getAttribute("data-testid")).toBe("theme-view-1");
    });

    test("merges the consumer's class attribute with the base class", () => {
        const host = render(
            '<lily-theme-view label="Current theme" value="dark" class="my-view"></lily-theme-view>',
        );

        const span = host.querySelector("span") as HTMLSpanElement;
        expect(span.classList.contains("theme-view")).toBe(true);
        expect(span.classList.contains("my-view")).toBe(true);
    });

    test("shows a change to its attributes after it is mounted (P50-T28)", async () => {
        document.body.innerHTML = `<lily-theme-view value="Light"></lily-theme-view>`;
        const el = document.querySelector("lily-theme-view")!;
        const span = el.querySelector("span.theme-view")!;
        el.setAttribute("value", "Dark");
        el.setAttribute("label", "Theme");
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(el.querySelector("span.theme-view")).toBe(span);
        expect(span.textContent).toBe("Theme\u00a0Dark");
    });
});
