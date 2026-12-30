import { render, screen } from "@testing-library/svelte";
import { describe, expect, test } from "vitest";
import ErrorNotice from "./ErrorNotice.svelte";

describe("ErrorNotice", () => {
    test("renders nothing when no message, errors, or children are given", () => {
        const { container } = render(ErrorNotice, {
            props: { title: "There is a problem" },
        });
        expect(container.querySelector(".error-summary")).toBeNull();
    });

    test("renders a single plain message inside ErrorSummary with role=alert", () => {
        render(ErrorNotice, {
            props: {
                title: "There is a problem",
                message: "Your session has ended. Sign in again.",
            },
        });

        const alert = screen.getByRole("alert");
        expect(alert.classList.contains("error-summary")).toBe(true);
        expect(screen.getByRole("heading", { level: 2, name: "There is a problem" })).toBeTruthy();
        expect(screen.getByText("Your session has ended. Sign in again.")).toBeTruthy();
    });

    test("renders field-linked error items as anchors", () => {
        render(ErrorNotice, {
            props: {
                title: "There is a problem",
                errors: [
                    { text: "Enter an email address", href: "#email" },
                    "Something else failed",
                ],
            },
        });

        const link = screen.getByRole("link", { name: "Enter an email address" });
        expect(link.getAttribute("href")).toBe("#email");
        expect(screen.getByText("Something else failed")).toBeTruthy();
    });
});
