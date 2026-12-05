import { render, screen } from "@solidjs/testing-library";
import userEvent from "@testing-library/user-event";
import { createSignal } from "solid-js";
import { describe, expect, test } from "vitest";

import RailLink from "./RailLink";
import RailNav from "./RailNav";

const nav = () => screen.getByRole("navigation", { name: "Main" });
const settled = () => new Promise((resolve) => setTimeout(resolve, 0));
const shown = () =>
    Array.from(document.querySelectorAll<HTMLElement>(".rail-nav-tooltip, .rail-link-tooltip"))
        .filter((el) => !el.hidden)
        .map((el) => el.textContent?.trim());

function Host(props: { start?: boolean; collapsible?: boolean }) {
    const [expanded, setExpanded] = createSignal(props.start ?? true);
    return (
        <>
            <RailNav
                label="Main"
                expandLabel="Expand navigation"
                collapseLabel="Collapse navigation"
                expanded={expanded()}
                onExpandedChange={setExpanded}
                collapsible={props.collapsible ?? true}
                icon="M"
            >
                <ul>
                    <li>
                        <RailLink
                            href="/roadmaps"
                            label="Roadmaps"
                            initials="Ro"
                            current
                        />
                    </li>
                    <li>
                        <RailLink
                            href="/reports"
                            label="Reports"
                            icon="R"
                        />
                    </li>
                </ul>
            </RailNav>
            <button
                type="button"
                onClick={() => setExpanded(true)}
            >
                Search
            </button>
        </>
    );
}

describe("RailNav", () => {
    test("folds and expands with focus kept, renaming the button", async () => {
        const user = userEvent.setup();
        render(() => <Host />);
        const button = screen.getByRole("button", { name: "Collapse navigation" });
        await user.tab();
        await user.keyboard("{Enter}");
        await settled();
        expect(nav().getAttribute("data-state")).toBe("compact");
        expect(button.textContent).toContain("Expand navigation");
        expect(document.activeElement).toBe(button);
    });

    test("keeps its own state when uncontrolled", async () => {
        const user = userEvent.setup();
        render(() => (
            <RailNav
                label="Main"
                expandLabel="Expand navigation"
                collapseLabel="Collapse navigation"
            />
        ));
        await user.click(screen.getByRole("button"));
        await settled();
        expect(nav().getAttribute("data-state")).toBe("compact");
    });

    test("the application can set the state", async () => {
        const user = userEvent.setup();
        render(() => <Host start={false} />);
        await user.click(screen.getByRole("button", { name: "Search" }));
        await settled();
        expect(nav().getAttribute("data-state")).toBe("expanded");
    });

    test("without collapsible there is no fold button", () => {
        render(() => <Host collapsible={false} />);
        expect(screen.queryByRole("button", { name: "Collapse navigation" })).toBeNull();
    });

    test("compact: links keep their names and reveal them on focus; Escape hides", async () => {
        const user = userEvent.setup();
        render(() => <Host start={false} />);
        await settled();
        screen.getByRole("link", { name: "Roadmaps" }).focus();
        await user.tab();
        expect(document.activeElement).toBe(screen.getByRole("link", { name: "Reports" }));
        expect(shown()).toEqual(["Reports"]);
        await user.keyboard("{Escape}");
        expect(shown()).toEqual([]);
    });
});
