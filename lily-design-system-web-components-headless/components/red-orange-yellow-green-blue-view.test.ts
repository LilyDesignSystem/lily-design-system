import { afterEach, describe, expect, test } from "vitest";

import { RedOrangeYellowGreenBlueView } from "./red-orange-yellow-green-blue-view.js";

if (!customElements.get("lily-red-orange-yellow-green-blue-view")) {
    customElements.define("lily-red-orange-yellow-green-blue-view", RedOrangeYellowGreenBlueView);
}

afterEach(() => {
    document.body.innerHTML = "";
});

function render(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}

describe("RedOrangeYellowGreenBlueView", () => {
    test("renders a native span with the correct class", () => {
        const host = render(
            '<lily-red-orange-yellow-green-blue-view label="Risk level"></lily-red-orange-yellow-green-blue-view>',
        );

        const span = host.querySelector("span") as HTMLSpanElement;
        expect(span).not.toBeNull();
        expect(span.className).toBe("red-orange-yellow-green-blue-view");
    });

    test("uses label as the accessible name", () => {
        const host = render(
            '<lily-red-orange-yellow-green-blue-view label="Risk level"></lily-red-orange-yellow-green-blue-view>',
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
        ).toBe(`${"Risk level"}\u00a0`);
        expect(host.querySelector("span")!.hasAttribute("aria-label")).toBe(false);
    });

    test("seeds the initial value as textContent and exposes a live value property", () => {
        const host = render(
            '<lily-red-orange-yellow-green-blue-view label="Risk level" value="yellow"></lily-red-orange-yellow-green-blue-view>',
        ) as unknown as RedOrangeYellowGreenBlueView;

        expect(
            host
                .querySelector("span")!
                .textContent?.replace(
                    host.querySelector("span")!.querySelector(".screen-reader-span")?.textContent ??
                        "",
                    "",
                ),
        ).toBe("yellow");
        expect(host.value).toBe("yellow");

        host.value = "blue";
        expect(
            host
                .querySelector("span")!
                .textContent?.replace(
                    host.querySelector("span")!.querySelector(".screen-reader-span")?.textContent ??
                        "",
                    "",
                ),
        ).toBe("blue");
        expect(host.value).toBe("blue");
    });

    test("defaults value to an empty string", () => {
        const host = render(
            '<lily-red-orange-yellow-green-blue-view label="Risk level"></lily-red-orange-yellow-green-blue-view>',
        );

        expect(
            host
                .querySelector("span")!
                .textContent?.replace(
                    host.querySelector("span")!.querySelector(".screen-reader-span")?.textContent ??
                        "",
                    "",
                ),
        ).toBe("");
    });

    test("appends the consumer's class onto the base class", () => {
        const host = render(
            '<lily-red-orange-yellow-green-blue-view label="Risk level" class="my-view"></lily-red-orange-yellow-green-blue-view>',
        );

        expect(host.querySelector("span")!.className).toBe(
            "red-orange-yellow-green-blue-view my-view",
        );
    });

    test("shows a change to its attributes after it is mounted (P50-T28)", async () => {
        document.body.innerHTML = `<lily-red-orange-yellow-green-blue-view value="red"></lily-red-orange-yellow-green-blue-view>`;
        const el = document.querySelector("lily-red-orange-yellow-green-blue-view")!;
        const span = el.querySelector("span.red-orange-yellow-green-blue-view")!;
        el.setAttribute("value", "blue");
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(el.querySelector("span.red-orange-yellow-green-blue-view")).toBe(span);
        expect(span.textContent).toBe("blue");
    });
});
