import { cleanup, render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, test } from "vitest";

import RailLink from "./RailLink.vue";

afterEach(cleanup);

describe("RailLink", () => {
    test("is one native link named by its label, the initials decorative", () => {
        render(RailLink, {
            props: { href: "/roadmaps", label: "Roadmaps", initials: "Ro" },
            attrs: { target: "_blank" },
        });
        const link = screen.getByRole("link", { name: "Roadmaps" });
        expect(link.getAttribute("class")).toContain("rail-link");
        expect(link.getAttribute("href")).toBe("/roadmaps");
        expect(link.getAttribute("target")).toBe("_blank");
        expect(link.hasAttribute("aria-current")).toBe(false);
        expect(link.querySelector(".rail-link-icon")?.textContent?.trim()).toBe("Ro");
    });

    test("current marks the page", () => {
        render(RailLink, { props: { href: "/", label: "Home", current: true } });
        expect(screen.getByRole("link").getAttribute("aria-current")).toBe("page");
    });
});

describe("RailLink in a compact rail", () => {
    test("reveals its label on focus and Escape hides it", async () => {
        const user = userEvent.setup();
        render({
            components: { RailLink },
            template:
                '<nav class="rail-nav" data-state="compact"><RailLink href="/reports" label="Reports" /></nav>',
        });
        await new Promise((resolve) => setTimeout(resolve, 0));
        const tip = document.querySelector<HTMLElement>(".rail-link-tooltip")!;
        await user.tab();
        expect(tip.hidden).toBe(false);
        await user.keyboard("{Escape}");
        expect(tip.hidden).toBe(true);
    });
});
