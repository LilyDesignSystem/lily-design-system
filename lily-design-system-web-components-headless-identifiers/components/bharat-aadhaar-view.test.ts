import { afterEach, describe, expect, test } from "vitest";

import { BharatAadhaarView } from "./bharat-aadhaar-view.js";

if (!customElements.get("lily-bharat-aadhaar-view")) {
    customElements.define("lily-bharat-aadhaar-view", BharatAadhaarView);
}

afterEach(() => {
    document.body.innerHTML = "";
});

function render(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}

describe("BharatAadhaarView", () => {
    test("renders a native span with the correct class", () => {
        const host = render(
            '<lily-bharat-aadhaar-view label="Aadhaar (आधार)" value="234567890123"></lily-bharat-aadhaar-view>',
        );

        const span = host.querySelector("span") as HTMLSpanElement;
        expect(span).not.toBeNull();
        expect(span.className).toBe("bharat-aadhaar-view");
    });

    test("uses label as the accessible name", () => {
        const host = render(
            '<lily-bharat-aadhaar-view label="Aadhaar (आधार)" value="234567890123"></lily-bharat-aadhaar-view>',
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
        ).toBe(`${"Aadhaar (आधार)"}\u00a0`);
        expect(host.querySelector("span")!.hasAttribute("aria-label")).toBe(false);
    });

    test("seeds the initial value as textContent and exposes a live value property", () => {
        const host = render(
            '<lily-bharat-aadhaar-view label="Aadhaar (आधार)" value="234567890123"></lily-bharat-aadhaar-view>',
        ) as unknown as BharatAadhaarView;

        expect(
            (host.querySelector("span") as HTMLSpanElement).textContent?.replace(
                (host.querySelector("span") as HTMLSpanElement).querySelector(".screen-reader-span")
                    ?.textContent ?? "",
                "",
            ),
        ).toBe("234567890123");
        expect(host.value).toBe("234567890123");

        host.value = "changed";
        expect(
            (host.querySelector("span") as HTMLSpanElement).textContent?.replace(
                (host.querySelector("span") as HTMLSpanElement).querySelector(".screen-reader-span")
                    ?.textContent ?? "",
                "",
            ),
        ).toBe("changed");
        expect(host.value).toBe("changed");
    });
});
