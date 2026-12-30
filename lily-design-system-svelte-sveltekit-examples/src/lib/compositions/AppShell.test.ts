import { createRawSnippet } from "svelte";
import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";
import AppShell from "./AppShell.svelte";

const brand = createRawSnippet(() => ({
    render: () => `<a href="/">Service Portal</a>`,
}));
const navigation = createRawSnippet(() => ({
    render: () =>
        `<ul><li><a href="/tickets">Tickets</a></li><li><a href="/assets">Assets</a></li></ul>`,
}));
const end = createRawSnippet(() => ({
    render: () => `<button type="button">Theme</button>`,
}));
const children = createRawSnippet(() => ({
    render: () => `<h1>Dashboard</h1>`,
}));

describe("AppShell", () => {
    test("renders built-in top bar (brand + end + leftmost hamburger) opening left sidebar drawer when desktop is false", async () => {
        const user = userEvent.setup();
        render(AppShell, {
            props: {
                skipLabel: "Skip to main content",
                headerLabel: "Service header",
                navigationLabel: "Primary navigation",
                menuLabel: "Toggle navigation",
                brand,
                end,
                navigation,
                children,
            },
        });

        expect(
            screen.getByRole("link", { name: "Skip to main content" }).getAttribute("href"),
        ).toBe("#main-content");
        expect(screen.getByRole("link", { name: "Service Portal" })).toBeTruthy();
        expect(screen.getByRole("button", { name: "Theme" })).toBeTruthy();
        expect(screen.getByRole("main")).toBeTruthy();

        const toggle = screen.getByRole("button", { name: "Toggle navigation" });
        expect(toggle.getAttribute("aria-haspopup")).toBe("dialog");
        expect(toggle.getAttribute("aria-expanded")).toBe("false");

        await user.click(toggle);
        expect(toggle.getAttribute("aria-expanded")).toBe("true");
        expect(screen.getByRole("navigation", { name: "Primary navigation" })).toBeTruthy();
        expect(screen.getByRole("link", { name: "Tickets" })).toBeTruthy();
    });

    test("renders foldable sidebar navigation column when desktop is true, defaulting foldLabel to menuLabel", async () => {
        const user = userEvent.setup();
        render(AppShell, {
            props: {
                skipLabel: "Skip to main content",
                navigationLabel: "Primary navigation",
                menuLabel: "Navigation panel",
                desktop: true,
                brand,
                end,
                navigation,
                children,
            },
        });

        const fold = screen.getByRole("button", { name: "Navigation panel" });
        expect(fold.getAttribute("aria-expanded")).toBe("true");
        expect(screen.getByRole("navigation", { name: "Primary navigation" })).toBeTruthy();

        await user.click(fold);
        expect(fold.getAttribute("aria-expanded")).toBe("false");
        expect(screen.queryByRole("navigation", { name: "Primary navigation" })).toBeNull();
    });
});
