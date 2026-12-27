import { fireEvent, render, screen } from "@testing-library/vue";
import { describe, expect, test, vi } from "vitest";

import Subject from "../../components/FloatingPanel.vue";

describe("FloatingPanel", () => {
    test("hidden when open is false", () => {
        render(Subject, { props: { label: "Panel", open: false }, slots: { default: "C" } });
        expect(screen.queryByRole("region")).toBeNull();
    });

    test("visible when open is true", () => {
        render(Subject, { props: { label: "Panel", open: true }, slots: { default: "C" } });
        expect(screen.getByRole("region", { name: "Panel" })).toBeTruthy();
    });

    test("renders children", () => {
        render(Subject, { props: { label: "Panel", open: true }, slots: { default: "Content" } });
        expect(screen.getByRole("region").textContent).toContain("Content");
    });

    test("passes through attributes", () => {
        render(Subject, {
            props: { label: "P", open: true, "data-testid": "fp" },
            slots: { default: "C" },
        });
        expect(screen.getByTestId("fp")).toBeTruthy();
    });

    // A button with popovertarget can open or close it, so the parent has to hear (tasks.md P96-T58).
    test("reports open through update:open", async () => {
        const onUpdate = vi.fn();
        render(Subject, {
            props: { label: "Panel", "onUpdate:open": onUpdate },
            slots: { default: "C" },
        });
        const panel = document.querySelector(".floating-panel")!;
        await fireEvent(panel, Object.assign(new Event("toggle"), { newState: "open" }));
        expect(onUpdate).toHaveBeenLastCalledWith(true);
    });
});
