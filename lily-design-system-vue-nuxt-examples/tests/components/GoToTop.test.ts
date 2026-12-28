import { describe, it, expect } from "vitest";
import { render } from "@testing-library/vue";
import GoToTop from "../../components/GoToTop.vue";

describe("GoToTop", () => {
    it("renders with class", () => {
        const { container } = render(GoToTop, {
            props: { label: "Test" },
            slots: { default: "content" },
        });
        const el = container.querySelector(".go-to-top");
        expect(el).toBeTruthy();
    });

    it("links to #top by default, or to href", () => {
        const { container } = render(GoToTop, { props: { label: "Test" } });
        expect(container.querySelector(".go-to-top")?.getAttribute("href")).toBe("#top");
        const own = render(GoToTop, { props: { label: "Test", href: "#start" } });
        expect(own.container.querySelector(".go-to-top")?.getAttribute("href")).toBe("#start");
    });
});
