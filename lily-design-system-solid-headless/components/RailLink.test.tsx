import { render, screen } from "@solidjs/testing-library";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";

import RailLink from "./RailLink";

describe("RailLink", () => {
    test("is one native link named by its label, the initials decorative", () => {
        render(() => (
            <RailLink
                href="/roadmaps"
                label="Roadmaps"
                initials="Ro"
                class="extra"
                target="_blank"
            />
        ));
        const link = screen.getByRole("link", { name: "Roadmaps" });
        expect(link.className).toBe("rail-link extra");
        expect(link.getAttribute("href")).toBe("/roadmaps");
        expect(link.getAttribute("target")).toBe("_blank");
        expect(link.hasAttribute("aria-current")).toBe(false);
        expect(link.querySelector(".rail-link-icon")?.textContent).toBe("Ro");
    });

    test("current marks the page", () => {
        render(() => (
            <RailLink
                href="/"
                label="Home"
                current
            />
        ));
        expect(screen.getByRole("link").getAttribute("aria-current")).toBe("page");
    });
});

describe("RailLink in a compact rail", () => {
    test("reveals its label on focus and Escape hides it", async () => {
        const user = userEvent.setup();
        render(() => (
            <nav
                class="rail-nav"
                data-state="compact"
            >
                <RailLink
                    href="/reports"
                    label="Reports"
                />
            </nav>
        ));
        await new Promise((resolve) => setTimeout(resolve, 0));
        const tip = document.querySelector<HTMLElement>(".rail-link-tooltip")!;
        await user.tab();
        expect(tip.hidden).toBe(false);
        await user.keyboard("{Escape}");
        expect(tip.hidden).toBe(true);
    });
});
