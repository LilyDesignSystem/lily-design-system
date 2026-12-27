import { describe, expect, test } from "vitest";
import { render } from "@testing-library/vue";

import Subject from "./ScrollerVideo.vue";

describe("ScrollerVideo", () => {
    test("renders a div with class scroller-video", () => {
        const { container } = render(Subject, {
            props: { src: "/v.mp4", label: "Story", alt: "A video" },
            slots: { default: "<section>step</section>" },
        });
        const root = container.querySelector(".scroller-video");
        expect(root).toBeTruthy();
        expect(root?.tagName).toBe("DIV");
    });

    test("applies aria-label from label prop", () => {
        const { container } = render(Subject, {
            props: { src: "/v.mp4", label: "Story", alt: "alt" },
            slots: { default: "<section>step</section>" },
        });
        expect(container.querySelector(".scroller-video")?.getAttribute("aria-label")).toBe(
            "Story",
        );
    });

    test("renders a video with the src attribute", () => {
        const { container } = render(Subject, {
            props: { src: "/v.mp4", label: "x", alt: "alt" },
            slots: { default: "<section>step</section>" },
        });
        const video = container.querySelector("video.scroller-video-element") as HTMLVideoElement;
        expect(video).toBeTruthy();
        expect(video.getAttribute("src")).toBe("/v.mp4");
    });

    test("background region exposes role=img with alt as aria-label", () => {
        const { container } = render(Subject, {
            props: {
                src: "/v.mp4",
                label: "x",
                alt: "A waterfall scene",
                preload: "none",
                "aria-roledescription": "vidéo",
            },
            slots: { default: "<section>step</section>" },
        });
        const bg = container.querySelector(".scroller-video-background");
        expect(bg?.getAttribute("role")).toBe("img");
        expect(bg?.getAttribute("aria-roledescription")).toBe("vidéo");
        expect(bg?.querySelector("video")?.getAttribute("preload")).toBe("none");
        expect(bg?.parentElement?.hasAttribute("preload")).toBe(false);
        expect(bg?.parentElement?.hasAttribute("aria-roledescription")).toBe(false);
        expect(bg?.getAttribute("aria-label")).toBe("A waterfall scene");
    });

    test("renders default slot inside the foreground", () => {
        const { container } = render(Subject, {
            props: { src: "/v.mp4", label: "x", alt: "alt" },
            slots: { default: "<section>step 1</section><section>step 2</section>" },
        });
        const fg = container.querySelector(".scroller-video-foreground");
        expect(fg).toBeTruthy();
        expect(fg?.children.length).toBe(2);
    });

    test("is a named group when labelled", () => {
        const { container } = render(Subject, {
            props: { label: "Story", src: "a.mp4", alt: "Alt" },
            slots: { default: "content" },
        });
        const root = container.querySelector(".scroller-video");
        expect(root?.getAttribute("role")).toBe("group");
        expect(root?.getAttribute("aria-label")).toBe("Story");
    });
});
