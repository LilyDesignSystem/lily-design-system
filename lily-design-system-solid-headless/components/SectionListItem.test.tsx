import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import SectionListItem from "./SectionListItem";

describe("SectionListItem", () => {
    it("renders with class", () => {
        const { container } = render(() => <SectionListItem>content</SectionListItem>);
        const el = container.querySelector(".section-list-item");
        expect(el).toBeTruthy();
    });

    it("renders no aria-label: the link inside names the item", () => {
        const { container } = render(() => (
            <SectionListItem>
                <a href="/a">A</a>
            </SectionListItem>
        ));
        expect(container.querySelector(".section-list-item")?.hasAttribute("aria-label")).toBe(
            false,
        );
    });

    it("sets data-current only when current", () => {
        const { container } = render(() => <SectionListItem current>content</SectionListItem>);
        expect(container.querySelector(".section-list-item")?.getAttribute("data-current")).toBe(
            "",
        );
        const plain = render(() => <SectionListItem>content</SectionListItem>);
        expect(
            plain.container.querySelector(".section-list-item")?.hasAttribute("data-current"),
        ).toBe(false);
    });
});
