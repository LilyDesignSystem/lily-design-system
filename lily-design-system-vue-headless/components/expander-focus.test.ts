// Expander from the Roadmaps integration (tasks.md P85-T7, finding 9): aria-controls names the region only while it is
// mounted, and focus follows the region.
import { render } from "@testing-library/vue";
import { h, nextTick } from "vue";
import { afterEach, describe, expect, test } from "vitest";
import Expander from "./Expander.vue";

const slots = {
    default: () => [h("input", { "aria-label": "Name" }), h("button", { type: "button" }, "Done")],
};

afterEach(() => {
    document.body.innerHTML = "";
});

describe("Expander (P85-T7)", () => {
    test("aria-controls names the region only while it is mounted", async () => {
        const { container, rerender } = render(Expander, { props: { label: "Details" }, slots });
        const button = container.querySelector(".expander > button")!;
        expect(button.hasAttribute("aria-controls")).toBe(false);
        await rerender({ expanded: true });
        expect(
            document.getElementById(button.getAttribute("aria-controls")!)!.getAttribute("role"),
        ).toBe("region");
    });

    test("closing with focus inside the region returns focus to the trigger", async () => {
        const { container, rerender } = render(Expander, {
            props: { label: "Details", expanded: true },
            slots,
            attachTo: document.body,
        });
        container.querySelector<HTMLInputElement>("[role=region] input")!.focus();
        await rerender({ expanded: false });
        await nextTick();
        expect(document.activeElement).toBe(container.querySelector(".expander > button"));
    });

    test("closing with focus elsewhere leaves it there", async () => {
        const outside = document.createElement("button");
        document.body.append(outside);
        const { rerender } = render(Expander, {
            props: { label: "Details", expanded: true },
            slots,
        });
        outside.focus();
        await rerender({ expanded: false });
        await nextTick();
        expect(document.activeElement).toBe(outside);
    });

    test("focusOnOpen moves focus to the first control on opening, never on the first render", async () => {
        const { container, rerender } = render(Expander, {
            props: { label: "Details", expanded: true, focusOnOpen: true },
            slots,
            attachTo: document.body,
        });
        await nextTick();
        expect(document.activeElement).toBe(document.body);
        await rerender({ expanded: false });
        await rerender({ expanded: true });
        await nextTick();
        expect(document.activeElement).toBe(container.querySelector("[role=region] input"));
    });
});
