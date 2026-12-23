import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";

import Subject from "./Badge";

describe("Badge", () => {
    test("is a plain span, not a live region, by default (P85-T5)", () => {
        render(<Subject>New</Subject>);

        const badge: HTMLElement = document.querySelector(".badge") as HTMLElement;
        expect(badge).toBeTruthy();
        expect(badge.textContent).toContain("New");
        expect(badge.getAttribute("role")).toBeNull();
    });

    test("defaults to type default", () => {
        render(<Subject>Badge</Subject>);

        const badge: HTMLElement = document.querySelector(".badge") as HTMLElement;
        expect(badge.getAttribute("data-type")).toBe("default");
    });

    test("applies custom type", () => {
        render(<Subject type="error">Error</Subject>);

        const badge: HTMLElement = document.querySelector(".badge") as HTMLElement;
        expect(badge.getAttribute("data-type")).toBe("error");
    });

    test("applies aria-label when label prop is provided", () => {
        render(<Subject label="3 unread messages">3</Subject>);

        const badge: HTMLElement = document.querySelector(".badge") as HTMLElement;
        expect(badge.getAttribute("aria-label")).toBe("3 unread messages");
        expect(badge.getAttribute("role")).toBe("img");
    });

    test("does not set aria-label when label prop is not provided", () => {
        render(<Subject>Info</Subject>);

        const badge: HTMLElement = document.querySelector(".badge") as HTMLElement;
        expect(badge.getAttribute("aria-label")).toBeNull();
    });

    test("passes through additional HTML attributes", () => {
        render(
            <Subject
                data-testid="my-badge"
                id="badge-1"
            >
                Tag
            </Subject>,
        );

        const badge: HTMLElement = screen.getByTestId("my-badge");
        expect(badge.getAttribute("id")).toBe("badge-1");
    });

    test("live: a polite live region, role=status (P85-T5)", () => {
        render(<Subject live>4</Subject>);

        const badge: HTMLElement = screen.getByRole("status");
        expect(badge.textContent).toContain("4");
        expect(badge.getAttribute("aria-label")).toBeNull();
    });

    test("live with a label: role=status named by the label (P85-T5)", () => {
        render(
            <Subject
                live
                label="4 unread messages"
            >
                4
            </Subject>,
        );

        const badge: HTMLElement = screen.getByRole("status");
        expect(badge.getAttribute("aria-label")).toBe("4 unread messages");
    });
});

test("a blank label leaves a static badge as visible text", () => {
    const { container } = render(<Subject label={" \u00a0"}>New</Subject>);
    const badge = container.querySelector(".badge")!;
    expect(badge.getAttribute("role")).toBeNull();
    expect(badge.getAttribute("aria-label")).toBeNull();
    expect(badge.textContent).toBe("New");
});
test("clearing forwarded names restores the component label and then the plain count", () => {
    const { rerender } = render(
        <Subject
            label="Inbox"
            aria-label="  未読  "
        >
            3
        </Subject>,
    );
    const badge = screen.getByRole("img");
    expect(badge.getAttribute("aria-label")).toBe("  未読  ");
    rerender(
        <Subject
            label="Inbox"
            aria-label={"\t"}
            aria-labelledby={"\u3000"}
        >
            3
        </Subject>,
    );
    expect(badge.hasAttribute("aria-labelledby")).toBe(false);
    expect(badge.getAttribute("aria-label")).toBe("Inbox");
    rerender(<Subject>3</Subject>);
    expect(badge.hasAttribute("role")).toBe(false);
    expect(badge.hasAttribute("aria-label")).toBe(false);
    expect(badge.textContent).toBe("3");
});

test("a reference names a static count and a blank override preserves a live label", () => {
    render(
        <>
            <span id="caption">Unread</span>
            <Subject aria-labelledby="caption">3</Subject>
            <Subject
                live
                label="Messages"
                aria-label=" "
            >
                4
            </Subject>
        </>,
    );
    expect(screen.getByRole("img", { name: "Unread" }).textContent).toBe("3");
    expect(screen.getByRole("status", { name: "Messages" }).textContent).toBe("4");
});
