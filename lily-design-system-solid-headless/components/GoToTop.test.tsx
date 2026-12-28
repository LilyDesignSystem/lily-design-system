import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import GoToTop from "./GoToTop";

describe("GoToTop", () => {
    it("renders with class", () => {
        const { container } = render(() => <GoToTop label="Test">content</GoToTop>);
        const el = container.querySelector(".go-to-top");
        expect(el).toBeTruthy();
    });

    it("links to #top by default, or to href", () => {
        const { container } = render(() => <GoToTop label="Test">content</GoToTop>);
        expect(container.querySelector(".go-to-top")?.getAttribute("href")).toBe("#top");
        const own = render(() => (
            <GoToTop
                label="Test"
                href="#start"
            >
                content
            </GoToTop>
        ));
        expect(own.container.querySelector(".go-to-top")?.getAttribute("href")).toBe("#start");
    });
});
