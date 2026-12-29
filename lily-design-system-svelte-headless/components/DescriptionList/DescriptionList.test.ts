import { describe, it, expect } from "vitest";
import { render } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import DescriptionList from "./DescriptionList.svelte";

function details() {
    return createRawSnippet(() => ({
        render: () => "<div><dt>Arrival</dt><dd>Friday</dd></div>",
    }));
}

describe("DescriptionList", () => {
    it("names the native list and removes the name when label is cleared", async () => {
        const { container, rerender } = render(DescriptionList, {
            props: { label: "Delivery details", children: details() },
        });
        const list = container.querySelector("dl.description-list")!;
        expect(list.getAttribute("aria-label")).toBe("Delivery details");
        expect(list.querySelector("dt")?.textContent).toBe("Arrival");
        await rerender({ label: undefined });
        expect(list.hasAttribute("aria-label")).toBe(false);
    });

    it("preserves an explicit aria-label override", () => {
        const { container } = render(DescriptionList, {
            props: { label: "Details", "aria-label": "Order details", children: details() },
        });
        expect(container.querySelector("dl")?.getAttribute("aria-label")).toBe("Order details");
    });
});
