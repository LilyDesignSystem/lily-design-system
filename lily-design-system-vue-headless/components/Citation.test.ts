import { describe, expect, test } from "vitest";
import { render } from "@testing-library/vue";

import Subject from "./Citation.vue";

describe("Citation", () => {
    test("renders a cite element with class citation", () => {
        const { container } = render(Subject, { props: {}, slots: { default: "content" } });
        const root = container.querySelector(".citation");
        expect(root).toBeTruthy();
        expect(root?.tagName).toBe("CITE");
    });

    test("renders slot content", () => {
        const { container } = render(Subject, { props: {}, slots: { default: "hello" } });
        expect(container.textContent).toContain("hello");
    });

    test("does not set aria-label when label is omitted", () => {
        const { container } = render(Subject, { slots: { default: "x" } });
        const root = container.querySelector(".citation");
        expect(root?.getAttribute("aria-label")).toBeNull();
    });

    test("renders label as hidden text, not aria-label", () => {
        const { container } = render(Subject, {
            props: { label: "Hello" },
            slots: { default: "x" },
        });
        const root = container.querySelector(".citation");
        expect(root?.getAttribute("aria-label")).toBeNull();
        expect(root?.querySelector(".screen-reader-span")?.textContent).toBe("Hello\u00a0");
    });
});
