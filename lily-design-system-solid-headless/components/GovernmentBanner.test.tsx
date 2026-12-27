import { fireEvent, render, screen } from "@solidjs/testing-library";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { flush } from "solid-js";

import Subject from "./GovernmentBanner";

describe("GovernmentBanner", () => {
    test("renders as a complementary landmark with aria-label", () => {
        render(() => (
            <Subject
                label="Official government website"
                headerText="An official website"
                expandLabel="Here's how you know"
            />
        ));

        const aside: HTMLElement = screen.getByRole("complementary", {
            name: "Official government website",
        });
        expect(aside).toBeTruthy();
    });

    test("applies the government-banner root class", () => {
        render(() => (
            <Subject
                label="Banner"
                headerText="Header"
                expandLabel="Toggle"
            />
        ));

        const aside: HTMLElement = screen.getByRole("complementary");
        expect(aside.className.includes("government-banner")).toBe(true);
    });

    test("renders the header text", () => {
        render(() => (
            <Subject
                label="Banner"
                headerText="An official website"
                expandLabel="Toggle"
            />
        ));

        const aside: HTMLElement = screen.getByRole("complementary");
        expect(aside.textContent).toContain("An official website");
    });

    test("renders a toggle button with aria-expanded false by default", () => {
        render(() => (
            <Subject
                label="Banner"
                headerText="Header"
                expandLabel="Here's how you know"
            />
        ));

        const button: HTMLElement = screen.getByRole("button", {
            name: "Here's how you know",
        });
        expect(button.getAttribute("aria-expanded")).toBe("false");
    });

    test("aria-expanded reflects the expanded prop", () => {
        render(() => (
            <Subject
                label="Banner"
                headerText="Header"
                expandLabel="Toggle"
                expanded
            />
        ));

        const button: HTMLElement = screen.getByRole("button");
        expect(button.getAttribute("aria-expanded")).toBe("true");
    });

    test("toggle button aria-controls matches panel id", () => {
        const { container } = render(() => (
            <Subject
                label="Banner"
                headerText="Header"
                expandLabel="Toggle"
                expanded
            >
                <p>Details</p>
            </Subject>
        ));

        const button: HTMLElement = screen.getByRole("button");
        const panelId: string | null = button.getAttribute("aria-controls");
        expect(panelId).toBeTruthy();

        const panel: HTMLElement | null = container.querySelector(`[id="${panelId!}"]`);
        expect(panel).toBeTruthy();
    });

    test("panel is hidden when collapsed", () => {
        const { container } = render(() => (
            <Subject
                label="Banner"
                headerText="Header"
                expandLabel="Toggle"
            >
                <p>Details</p>
            </Subject>
        ));

        const panel: HTMLElement = container.querySelector(".government-banner-details")!;
        expect(panel.hasAttribute("hidden")).toBe(true);
    });

    test("panel is visible when expanded", () => {
        const { container } = render(() => (
            <Subject
                label="Banner"
                headerText="Header"
                expandLabel="Toggle"
                expanded
            >
                <p>Details</p>
            </Subject>
        ));

        const panel: HTMLElement = container.querySelector(".government-banner-details")!;
        expect(panel.hasAttribute("hidden")).toBe(false);
    });

    test("calls onToggle when the toggle button is clicked", async () => {
        const user: UserEvent = userEvent.setup();
        const handleToggle = vi.fn();
        render(() => (
            <Subject
                label="Banner"
                headerText="Header"
                expandLabel="Toggle"
                onToggle={handleToggle}
            />
        ));

        await user.click(screen.getByRole("button"));
        expect(handleToggle).toHaveBeenCalledOnce();
    });
});

describe("GovernmentBanner opens itself (P54-T1)", () => {
    test("with no expanded prop the toggle opens and closes the details, and onToggle hears the new state", () => {
        const heard: boolean[] = [];
        const { container } = render(() => (
            <Subject
                label="Official"
                headerText="An official website"
                expandLabel="Here's how you know"
                onToggle={(open) => heard.push(open)}
            >
                <p>Details</p>
            </Subject>
        ));
        const button = container.querySelector("button")!;
        const details = container.querySelector(".government-banner-details") as HTMLElement;
        expect(details.hidden).toBe(true);
        fireEvent.click(button);
        flush();
        expect(button.getAttribute("aria-expanded")).toBe("true");
        expect(details.hidden).toBe(false);
        fireEvent.click(button);
        flush();
        expect(details.hidden).toBe(true);
        expect(heard).toEqual([true, false]);
    });

    // The stable sub-classes the Svelte catalog renders (tasks.md P96-T76).
    test("the header text carries government-banner-headline, and its older name", () => {
        const { container } = render(() => (
            <Subject
                label="L"
                headerText="H"
                expandLabel="E"
            />
        ));
        expect(
            container.querySelector(".government-banner-headline.government-banner-text"),
        ).toBeTruthy();
    });
});
