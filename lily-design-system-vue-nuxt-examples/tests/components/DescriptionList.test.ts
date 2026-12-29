import { describe, it, expect } from "vitest";
import { render } from "@testing-library/vue";
import DescriptionList from "../../components/DescriptionList.vue";

describe("DescriptionList", () => {
    it("labels the native description list", () => {
        const { container } = render(DescriptionList, {
            props: { label: "Test" },
            slots: { default: "content" },
        });
        const el = container.querySelector("dl.description-list");
        expect(el?.getAttribute("aria-label")).toBe("Test");
    });
});
