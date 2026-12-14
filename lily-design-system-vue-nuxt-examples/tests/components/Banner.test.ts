import { render, screen } from "@testing-library/vue";
import { userEvent, type UserEvent } from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";

import Subject from "../../components/Banner.vue";

describe("Banner", () => {
    test("label names the region, so it is a landmark", () => {
        render(Subject, { props: { label: "Service update" }, slots: { default: "Planned work" } });

        expect(screen.getByRole("region", { name: "Service update" })).toBeTruthy();
    });

    test("live sets aria-live, polite by default", () => {
        render(Subject, { props: { live: "assertive" }, slots: { default: "Now" } });

        expect(screen.getByRole("region").getAttribute("aria-live")).toBe("assertive");
    });

    test("without label, no aria-label is rendered", () => {
        const { container } = render(Subject, { slots: { default: "Planned work" } });

        expect(container.querySelector(".banner")?.hasAttribute("aria-label")).toBe(false);
    });

    test("renders with region role", () => {
        render(Subject, { slots: { default: "Announcement" } });

        const banner: HTMLElement = screen.getByRole("region");
        expect(banner).toBeTruthy();
        expect(banner.textContent).toContain("Announcement");
    });

    test("defaults to type info", () => {
        render(Subject, { slots: { default: "Info message" } });

        const banner: HTMLElement = screen.getByRole("region");
        expect(banner.getAttribute("data-type")).toBe("info");
    });

    test("applies custom type", () => {
        render(Subject, { props: { type: "warning" }, slots: { default: "Warning" } });

        const banner: HTMLElement = screen.getByRole("region");
        expect(banner.getAttribute("data-type")).toBe("warning");
    });

    test("has aria-live polite for dynamic content", () => {
        render(Subject, { slots: { default: "Dynamic" } });

        const banner: HTMLElement = screen.getByRole("region");
        expect(banner.getAttribute("aria-live")).toBe("polite");
    });

    test("shows dismiss button when dismissible", () => {
        render(Subject, {
            props: { dismissible: true, closeLabel: "Dismiss banner" },
            slots: { default: "Dismissible" },
        });

        const button: HTMLElement = screen.getByRole("button", { name: "Dismiss banner" });
        expect(button).toBeTruthy();
    });

    test("hides dismiss button when not dismissible", () => {
        render(Subject, { slots: { default: "Not dismissible" } });

        const button: HTMLElement | null = screen.queryByRole("button");
        expect(button).toBeNull();
    });

    test("dismisses banner on button click", async () => {
        const user: UserEvent = userEvent.setup();
        const handleClose = vi.fn();
        render(Subject, {
            props: { dismissible: true, closeLabel: "Close", onclose: handleClose },
            slots: { default: "Dismiss me" },
        });

        const button: HTMLElement = screen.getByRole("button", { name: "Close" });
        await user.click(button);

        expect(handleClose).toHaveBeenCalledOnce();
        expect(screen.queryByRole("region")).toBeNull();
    });

    test("passes through additional HTML attributes", () => {
        render(Subject, { props: { "data-testid": "my-banner" }, slots: { default: "Content" } });

        const banner: HTMLElement = screen.getByTestId("my-banner");
        expect(banner).toBeTruthy();
    });
});
