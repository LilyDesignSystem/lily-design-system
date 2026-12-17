import { render, screen } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, test } from "vitest";

import Subject from "./Expander";

describe("Expander", () => {
    test("renders toggle button", () => {
        render(<Subject label="More">Content</Subject>);
        expect(screen.getByRole("button", { name: "More" })).toBeTruthy();
    });

    test("collapsed by default", () => {
        render(<Subject label="More">Hidden</Subject>);
        expect(screen.getByRole("button").getAttribute("aria-expanded")).toBe("false");
        expect(screen.queryByRole("region")).toBeNull();
    });

    test("clicking expands content", async () => {
        const user: UserEvent = userEvent.setup();
        render(<Subject label="More">Visible</Subject>);
        await user.click(screen.getByRole("button"));
        expect(screen.getByRole("button").getAttribute("aria-expanded")).toBe("true");
        expect(screen.getByRole("region")).toBeTruthy();
    });

    test("region has aria-label", async () => {
        const user: UserEvent = userEvent.setup();
        render(<Subject label="Details">Info</Subject>);
        await user.click(screen.getByRole("button"));
        expect(screen.getByRole("region").getAttribute("aria-label")).toBe("Details");
    });

    test("button has aria-controls", () => {
        // Only while the region is mounted (tasks.md P85-T7): collapsed, there is nothing to name.
        render(
            <Subject
                label="More"
                expanded
            >
                C
            </Subject>,
        );
        expect(screen.getByRole("button").getAttribute("aria-controls")).toBeTruthy();
    });

    test("clicking again collapses", async () => {
        const user: UserEvent = userEvent.setup();
        render(
            <Subject
                label="More"
                expanded
            >
                C
            </Subject>,
        );
        await user.click(screen.getByRole("button"));
        expect(screen.getByRole("button").getAttribute("aria-expanded")).toBe("false");
    });

    test("passes through attributes", () => {
        render(
            <Subject
                label="M"
                data-testid="exp"
            >
                C
            </Subject>,
        );
        expect(screen.getByTestId("exp")).toBeTruthy();
    });
});

describe("Expander trigger, actions, region and focus return (tasks.md P96-T53, as in the Svelte catalog)", () => {
    test("the trigger is the button's content and name; actions sit beside it, not inside", async () => {
        const user = userEvent.setup();
        const { container } = render(
            <Subject
                label="Opening date"
                trigger={
                    <span>
                        <span lang="cy">Agor</span> <span aria-hidden="true">▾</span>
                    </span>
                }
                actions={<button type="button">Clirio</button>}
            >
                <fieldset>
                    <legend>Dyddiad agor</legend>
                    <input aria-label="Diwrnod" />
                </fieldset>
            </Subject>,
        );
        const button = screen.getByRole("button", { name: "Agor" });
        expect(button.querySelector('[lang="cy"]')).not.toBeNull();
        const clear = screen.getByRole("button", { name: "Clirio" });
        expect(button.contains(clear)).toBe(false);
        expect(clear.closest(".expander-actions")?.parentElement).toBe(
            container.querySelector(".expander"),
        );
        await user.click(button);
        expect(button.getAttribute("aria-expanded")).toBe("true");
        expect(screen.getByRole("region", { name: "Opening date" })).toBeTruthy();
    });

    test("without them the button shows the label and there is no actions wrapper", () => {
        const { container } = render(<Subject label="More">x</Subject>);
        expect(screen.getByRole("button", { name: "More" })).toBeTruthy();
        expect(container.querySelector(".expander-actions")).toBeNull();
    });

    test("names its parts: .expander-trigger and .expander-content", async () => {
        const user = userEvent.setup();
        const { container } = render(<Subject label="More">x</Subject>);
        const button = container.querySelector(".expander-trigger")!;
        expect(button.localName).toBe("button");
        await user.click(button);
        expect(container.querySelector(".expander-content")?.getAttribute("role")).toBe("region");
    });

    test("region false: content that names itself is not a second labelled region", async () => {
        const user = userEvent.setup();
        const { container } = render(
            <Subject
                label="Opening date"
                region={false}
            >
                <fieldset>
                    <legend>Opening date</legend>
                    <input aria-label="Day" />
                </fieldset>
            </Subject>,
        );
        await user.click(screen.getByRole("button", { name: "Opening date" }));
        const content = container.querySelector(".expander-content")!;
        expect(content.hasAttribute("role")).toBe(false);
        expect(content.hasAttribute("aria-label")).toBe(false);
        expect(screen.queryByRole("region")).toBeNull();
        expect(screen.getByRole("button").getAttribute("aria-controls")).toBe(content.id);
    });

    test("collapsing from inside the content returns focus to the trigger", async () => {
        const user = userEvent.setup();
        function Page() {
            const [expanded, setExpanded] = useState(true);
            return (
                <Subject
                    label="Details"
                    expanded={expanded}
                    onChange={setExpanded}
                >
                    <button
                        type="button"
                        onClick={() => setExpanded(false)}
                    >
                        Done
                    </button>
                </Subject>
            );
        }
        render(<Page />);
        await user.click(screen.getByRole("button", { name: "Done" }));
        expect(screen.queryByRole("region")).toBeNull();
        expect(document.activeElement).toBe(screen.getByRole("button", { name: "Details" }));
    });

    test("collapsing while focus is elsewhere leaves focus there", async () => {
        function Page() {
            const [expanded, setExpanded] = useState(true);
            return (
                <>
                    <button
                        type="button"
                        onClick={() => setExpanded(false)}
                    >
                        Close it
                    </button>
                    <Subject
                        label="Details"
                        expanded={expanded}
                        onChange={setExpanded}
                    >
                        <p>Text</p>
                    </Subject>
                </>
            );
        }
        const user = userEvent.setup();
        render(<Page />);
        const outside = screen.getByRole("button", { name: "Close it" });
        await user.click(outside);
        expect(screen.queryByRole("region")).toBeNull();
        expect(document.activeElement).toBe(outside);
    });
});
