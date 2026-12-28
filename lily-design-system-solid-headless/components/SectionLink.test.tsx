import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import SectionLink from "./SectionLink";

describe("SectionLink", () => {
    it("renders with class", () => {
        const { container } = render(() => <SectionLink label="Test">content</SectionLink>);
        const el = container.querySelector(".section-link");
        expect(el).toBeTruthy();
    });

    it("links to #top by default, or to href", () => {
        const { container } = render(() => <SectionLink label="Test">content</SectionLink>);
        expect(container.querySelector(".section-link")?.getAttribute("href")).toBe("#top");
        const own = render(() => (
            <SectionLink
                label="Test"
                href="#start"
            >
                content
            </SectionLink>
        ));
        expect(own.container.querySelector(".section-link")?.getAttribute("href")).toBe("#start");
    });
});
