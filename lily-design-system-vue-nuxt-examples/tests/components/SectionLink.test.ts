import { describe, it, expect } from "vitest";
import { render } from "@testing-library/vue";
import SectionLink from "../../components/SectionLink.vue";

describe("SectionLink", () => {
    it("renders with class", () => {
        const { container } = render(SectionLink, {
            props: { label: "Test" },
            slots: { default: "content" },
        });
        const el = container.querySelector(".section-link");
        expect(el).toBeTruthy();
    });

    it("links to #top by default, or to href", () => {
        const { container } = render(SectionLink, { props: { label: "Test" } });
        expect(container.querySelector(".section-link")?.getAttribute("href")).toBe("#top");
        const own = render(SectionLink, { props: { label: "Test", href: "#start" } });
        expect(own.container.querySelector(".section-link")?.getAttribute("href")).toBe("#start");
    });
});
