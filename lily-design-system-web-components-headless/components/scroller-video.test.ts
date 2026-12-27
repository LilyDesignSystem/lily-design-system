import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { ScrollerVideo } from "./scroller-video.js";

if (!customElements.get("lily-scroller-video")) {
    customElements.define("lily-scroller-video", ScrollerVideo);
}

type ObserverCallback = (entries: Partial<IntersectionObserverEntry>[]) => void;
let lastCallback: ObserverCallback | null = null;

class FakeIntersectionObserver {
    constructor(callback: ObserverCallback) {
        lastCallback = callback;
    }
    observe(): void {}
    disconnect(): void {}
    unobserve(): void {}
    takeRecords(): [] {
        return [];
    }
}

afterEach(() => {
    document.body.innerHTML = "";
});

function render(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}

const MARKUP =
    '<lily-scroller-video src="/story.mp4" label="Our story in video" alt="A time-lapse of the harbour at dawn">' +
    "<div>Step 1</div>" +
    "<div>Step 2</div>" +
    "</lily-scroller-video>";

describe("ScrollerVideo", () => {
    beforeEach(() => {
        lastCallback = null;
        vi.stubGlobal(
            "IntersectionObserver",
            FakeIntersectionObserver as unknown as typeof IntersectionObserver,
        );
    });

    test("carries the base class", () => {
        const host = render(MARKUP);

        expect(host.classList.contains("scroller-video")).toBe(true);
    });

    test("uses label as the accessible name", () => {
        const host = render(MARKUP);

        expect(host.getAttribute("aria-label")).toBe("Our story in video");
    });

    test("renders a muted, playsinline video with the given src", () => {
        const host = render(MARKUP);

        const video = host.querySelector("video") as HTMLVideoElement;
        expect(video.src).toContain("/story.mp4");
        expect(video.muted).toBe(true);
        expect(video.playsInline).toBe(true);
    });

    test("applies the localized role description and preload when first connected", () => {
        const host = render(
            '<lily-scroller-video src="/story.mp4" alt="Le port" role-description="vidéo" preload="metadata"></lily-scroller-video>',
        );

        const background = host.querySelector('[role="img"]')!;
        expect(background.getAttribute("aria-label")).toBe("Le port");
        expect(background.getAttribute("aria-roledescription")).toBe("vidéo");
        expect(background.querySelector("video")?.preload).toBe("metadata");
    });

    test("wraps the video in a role=img background with aria-roledescription and alt text", () => {
        const host = render(MARKUP);

        const background = host.querySelector(".scroller-video-background")!;
        expect(background.getAttribute("role")).toBe("img");
        expect(background.getAttribute("aria-roledescription")).toBeNull();
        host.setAttribute("role-description", "vidéo");
        host.setAttribute("preload", "none");
        expect(background.getAttribute("aria-roledescription")).toBe("vidéo");
        expect(background.querySelector("video")?.getAttribute("preload")).toBe("none");
        host.removeAttribute("role-description");
        host.removeAttribute("preload");
        expect(background.getAttribute("aria-roledescription")).toBeNull();
        expect(background.querySelector("video")?.getAttribute("preload")).toBe("auto");
        expect(background.getAttribute("aria-label")).toBe("A time-lapse of the harbour at dawn");
    });

    test("builds a scroller-video-foreground scroller-base region with the step children", () => {
        const host = render(MARKUP);

        const foreground = host.querySelector(".scroller-video-foreground")!;
        expect(foreground.classList.contains("scroller-base")).toBe(true);
        expect(foreground.children.length).toBe(2);
    });

    test("reports the active step index via the index property and lily-index-change", () => {
        const host = render(MARKUP) as unknown as ScrollerVideo;
        const handler = vi.fn();
        host.addEventListener("lily-index-change", handler);
        const stepTwo = host.querySelector(".scroller-video-foreground")!.children[1];

        lastCallback?.([
            { isIntersecting: true, target: stepTwo } as unknown as IntersectionObserverEntry,
        ]);

        expect(host.index).toBe(1);
        expect(handler).toHaveBeenCalled();
    });

    test("is a named group when labelled", () => {
        const host = render('<lily-scroller-video label="Story"></lily-scroller-video>');

        expect(host.getAttribute("role")).toBe("group");
        expect(host.getAttribute("aria-label")).toBe("Story");
    });
});

describe("scroller-video follows its attributes (P50-T28)", () => {
    test("shows a change to label, alt, src and class, and tracks the steps again with a new offset", () => {
        let made = 0;
        class CountingObserver {
            disconnected = false;
            constructor() {
                made += 1;
            }
            observe(): void {}
            disconnect(): void {
                this.disconnected = true;
            }
            unobserve(): void {}
            takeRecords(): [] {
                return [];
            }
        }
        vi.stubGlobal(
            "IntersectionObserver",
            CountingObserver as unknown as typeof IntersectionObserver,
        );
        const host = render(
            '<lily-scroller-video src="/a.mp4" alt="Old"><div>Step 1</div></lily-scroller-video>',
        );
        expect(made).toBe(1);
        host.setAttribute("label", "Story");
        host.setAttribute("class", "wide");
        expect(host.className).toBe("scroller-video wide");
        expect(host.getAttribute("aria-label")).toBe("Story");
        expect(host.getAttribute("role")).toBe("group");
        host.setAttribute("offset", "0.3");
        expect(made).toBe(2);
        host.removeAttribute("label");
        expect(host.hasAttribute("aria-label")).toBe(false);
        host.setAttribute("alt", "A walk through the ward");
        host.setAttribute("src", "/b.mp4");
        expect(host.querySelector(".scroller-video-background")?.getAttribute("aria-label")).toBe(
            "A walk through the ward",
        );
        expect(host.querySelector("video")?.getAttribute("src")).toBe("/b.mp4");
        vi.unstubAllGlobals();
    });
});
