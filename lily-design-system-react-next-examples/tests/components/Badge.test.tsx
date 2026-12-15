import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import Badge from "@lily/Badge";

// A Badge is a live region only when asked (tasks.md P85-T5).
describe("Badge", () => {
    test("is a plain span, not a live region, by default", () => {
        const { container } = render(<Badge>New</Badge>);
        const badge = container.querySelector(".badge") as HTMLElement;
        expect(badge.textContent).toContain("New");
        expect(badge.getAttribute("role")).toBeNull();
    });

    test("sets data-type attribute", () => {
        const { container } = render(<Badge type="warning">Alert</Badge>);
        expect(container.querySelector(".badge")!.getAttribute("data-type")).toBe("warning");
    });

    test("a label names a static badge as role=img", () => {
        render(<Badge label="3 unread messages">3</Badge>);
        const badge = screen.getByRole("img", { name: "3 unread messages" });
        expect(badge.textContent).toContain("3");
    });

    test("live makes it role=status", () => {
        render(<Badge live>4</Badge>);
        expect(screen.getByRole("status").textContent).toContain("4");
    });

    test("defaults to default type", () => {
        const { container } = render(<Badge>Default</Badge>);
        expect(container.querySelector(".badge")!.getAttribute("data-type")).toBe("default");
    });
});
