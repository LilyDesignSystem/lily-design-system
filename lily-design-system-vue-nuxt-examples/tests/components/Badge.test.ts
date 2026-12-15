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
