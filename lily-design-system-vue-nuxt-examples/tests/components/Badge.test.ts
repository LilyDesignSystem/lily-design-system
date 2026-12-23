import { render, screen } from "@testing-library/vue";
import { describe, expect, test } from "vitest";

import Subject from "../../components/Badge.vue";

describe("Badge", () => {
    test("is a plain span, not a live region, by default (P85-T5)", () => {
        render(Subject, { slots: { default: "New" } });

        const badge: HTMLElement = document.querySelector(".badge") as HTMLElement;
        expect(badge).toBeTruthy();
        expect(badge.textContent).toContain("New");
        expect(badge.getAttribute("role")).toBeNull();
    });

    test("defaults to type default", () => {
        render(Subject, { slots: { default: "Badge" } });

        const badge: HTMLElement = document.querySelector(".badge") as HTMLElement;
        expect(badge.getAttribute("data-type")).toBe("default");
    });

    test("applies custom type", () => {
        render(Subject, { props: { type: "error" }, slots: { default: "Error" } });

        const badge: HTMLElement = document.querySelector(".badge") as HTMLElement;
        expect(badge.getAttribute("data-type")).toBe("error");
    });

    test("applies aria-label when label prop is provided", () => {
        render(Subject, { props: { label: "3 unread messages" }, slots: { default: "3" } });

        const badge: HTMLElement = document.querySelector(".badge") as HTMLElement;
        expect(badge.getAttribute("aria-label")).toBe("3 unread messages");
        expect(badge.getAttribute("role")).toBe("img");
    });

    test("does not set aria-label when label prop is not provided", () => {
        render(Subject, { slots: { default: "Info" } });

        const badge: HTMLElement = document.querySelector(".badge") as HTMLElement;
        expect(badge.getAttribute("aria-label")).toBeNull();
    });

    test("passes through additional HTML attributes", () => {
        render(Subject, {
            props: { "data-testid": "my-badge", id: "badge-1" },
            slots: { default: "Tag" },
        });

        const badge: HTMLElement = screen.getByTestId("my-badge");
        expect(badge.getAttribute("id")).toBe("badge-1");
    });

    test("live: a polite live region, role=status (P85-T5)", () => {
        render(Subject, { props: { live: true }, slots: { default: "4" } });

        const badge: HTMLElement = screen.getByRole("status");
        expect(badge.textContent).toContain("4");
        expect(badge.getAttribute("aria-label")).toBeNull();
    });

    test("live with a label: role=status named by the label (P85-T5)", () => {
        render(Subject, {
            props: { live: true, label: "4 unread messages" },
            slots: { default: "4" },
        });

        const badge: HTMLElement = screen.getByRole("status");
        expect(badge.getAttribute("aria-label")).toBe("4 unread messages");
    });
});

test("a blank name preserves the content and a later label names the count", async () => {
    const { container, rerender } = render(Subject, {
        props: { label: " \u00a0" },
        slots: { default: "3" },
    });
    const badge = container.querySelector(".badge")!;
    expect(badge.getAttribute("aria-label")).toBeNull();
    expect(badge.getAttribute("role")).toBeNull();
    await rerender({ label: "Unread" });
    expect(screen.getByRole("img", { name: "Unread" })).toBe(badge);
});
test("a forwarded name sets the role and stays current", async () => {
    const { rerender } = render(Subject, {
        props: { "aria-label": "Unread" },
        slots: { default: "3" },
    });
    const badge = screen.getByRole("img", { name: "Unread" });
    await rerender({ live: true, label: "Count", "aria-label": " " });
    expect(screen.getByRole("status", { name: "Count" })).toBe(badge);
    await rerender({ live: false, label: " ", "aria-labelledby": "count context" });
    expect(badge.getAttribute("role")).toBe("img");
    expect(badge.getAttribute("aria-labelledby")).toBe("count context");
    await rerender({ "aria-labelledby": "\u3000" });
    expect(badge.hasAttribute("aria-labelledby")).toBe(false);
    expect(badge.hasAttribute("role")).toBe(false);
    expect(badge.textContent).toBe("3");
});
