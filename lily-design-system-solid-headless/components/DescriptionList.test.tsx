import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import DescriptionList from "./DescriptionList";

describe("DescriptionList", () => {
    it("labels the native description list", () => {
        const { container } = render(() => <DescriptionList label="Test">content</DescriptionList>);
        const el = container.querySelector("dl.description-list");
        expect(el?.getAttribute("aria-label")).toBe("Test");
    });
});
