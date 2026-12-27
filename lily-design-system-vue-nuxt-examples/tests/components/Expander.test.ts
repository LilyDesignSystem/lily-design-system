import { render, screen } from "@testing-library/vue";
import { userEvent, type UserEvent } from "@testing-library/user-event";
import { describe, expect, test } from "vitest";

import Subject from "../../components/Expander.vue";

describe("Expander", () => {
    test("renders toggle button", () => {
        render(Subject, { props: { label: "More" }, slots: { default: "Content" } });
        expect(screen.getByRole("button", { name: "More" })).toBeTruthy();
    });

    test("collapsed by default", () => {
        render(Subject, { props: { label: "More" }, slots: { default: "Hidden" } });
        expect(screen.getByRole("button").getAttribute("aria-expanded")).toBe("false");
        expect(screen.queryByRole("region")).toBeNull();
    });

    test("clicking expands content", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "More" }, slots: { default: "Visible" } });
        await user.click(screen.getByRole("button"));
        expect(screen.getByRole("button").getAttribute("aria-expanded")).toBe("true");
        expect(screen.getByRole("region")).toBeTruthy();
    });

    test("region has aria-label", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Details" }, slots: { default: "Info" } });
        await user.click(screen.getByRole("button"));
        expect(screen.getByRole("region").getAttribute("aria-label")).toBe("Details");
    });

    test("button has aria-controls", () => {
        // Only while the region is mounted (tasks.md P85-T7): collapsed, there is nothing to name.
        render(Subject, { props: { label: "More", expanded: true }, slots: { default: "C" } });
        expect(screen.getByRole("button").getAttribute("aria-controls")).toBeTruthy();
    });

    test("clicking again collapses", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "More", expanded: true }, slots: { default: "C" } });
        await user.click(screen.getByRole("button"));
        expect(screen.getByRole("button").getAttribute("aria-expanded")).toBe("false");
    });

    test("passes through attributes", () => {
        render(Subject, { props: { label: "M", "data-testid": "exp" }, slots: { default: "C" } });
        expect(screen.getByTestId("exp")).toBeTruthy();
    });

    // The stable sub-classes a theme styles (components/expander; tasks.md P96-T75).
    test("the button and the content carry their sub-classes", () => {
        const { container } = render(Subject, {
            props: { label: "More", expanded: true },
            slots: { default: "C" },
        });
        expect(container.querySelector("button")!.className).toBe("expander-trigger");
        expect(container.querySelector("[role=region]")!.className).toBe("expander-content");
    });

    // trigger, actions and region, as in the Svelte and React catalogs (tasks.md P96-T75).
    test("the trigger slot is the button's content; actions sit beside it, not inside", () => {
        const { container } = render(Subject, {
            props: { label: "More", expanded: true },
            slots: {
                default: "C",
                trigger: "Summary",
                actions: '<button type="button" data-clear>Clear</button>',
            },
        });
        const button = container.querySelector<HTMLButtonElement>("button.expander-trigger")!;
        expect(button.textContent!.trim()).toBe("Summary");
        const clear = container.querySelector("[data-clear]")!;
        expect(button.contains(clear)).toBe(false);
        expect(clear.closest(".expander-actions")!.previousElementSibling).toBe(button);
        expect(container.querySelector(".expander-actions")!.nextElementSibling!.className).toBe(
            "expander-content",
        );
    });

    test("without those slots the button shows the label and there is no actions wrapper", () => {
        const { container } = render(Subject, {
            props: { label: "More" },
            slots: { default: "C" },
        });
        expect(container.querySelector("button")!.textContent!.trim()).toBe("More");
        expect(container.querySelector(".expander-actions")).toBeNull();
    });

    test("region false: the content is not a second labelled region", () => {
        const { container } = render(Subject, {
            props: { label: "More", expanded: true, region: false },
            slots: { default: "C" },
        });
        const content = container.querySelector(".expander-content")!;
        expect(content.hasAttribute("role")).toBe(false);
        expect(content.hasAttribute("aria-label")).toBe(false);
        expect(container.querySelector("button")!.getAttribute("aria-controls")).toBe(content.id);
    });
});
