import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { afterEach, describe, expect, test } from "vitest";

import RailLink from "./RailLink";
import RailNav from "./RailNav";

afterEach(cleanup);

const nav = () => screen.getByRole("navigation", { name: "Main" });
const shown = () =>
    Array.from(document.querySelectorAll<HTMLElement>(".rail-nav-tooltip, .rail-link-tooltip"))
        .filter((el) => !el.hidden)
        .map((el) => el.textContent?.trim());

function Host(props: { defaultExpanded?: boolean; collapsible?: boolean }) {
    const [expanded, setExpanded] = React.useState(props.defaultExpanded ?? true);
    return (
        <>
            <RailNav
                label="Main"
                expandLabel="Expand navigation"
                collapseLabel="Collapse navigation"
                expanded={expanded}
                onExpandedChange={setExpanded}
                collapsible={props.collapsible}
                icon="≡"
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
        render(<Host />);
        expect(nav().getAttribute("data-state")).toBe("expanded");
        const button = screen.getByRole("button", { name: "Collapse navigation" });
        await user.tab();
        await user.keyboard("{Enter}");
        expect(nav().getAttribute("data-state")).toBe("compact");
        expect(button.textContent).toContain("Expand navigation");
        expect(document.activeElement).toBe(button);
    });

    test("keeps its own state when uncontrolled", async () => {
        const user = userEvent.setup();
        render(
            <RailNav
                label="Main"
                expandLabel="Expand navigation"
                collapseLabel="Collapse navigation"
            />,
        );
        await user.click(screen.getByRole("button"));
        expect(nav().getAttribute("data-state")).toBe("compact");
    });

    test("the application can set the state", async () => {
        const user = userEvent.setup();
        render(<Host defaultExpanded={false} />);
        await user.click(screen.getByRole("button", { name: "Search" }));
        expect(nav().getAttribute("data-state")).toBe("expanded");
    });

    test("without collapsible there is no fold button", () => {
        render(<Host collapsible={false} />);
        expect(screen.queryByRole("button", { name: "Collapse navigation" })).toBeNull();
    });

    test("compact: links keep their names and reveal them on focus; Escape hides", async () => {
        const user = userEvent.setup();
        render(<Host defaultExpanded={false} />);
        screen.getByRole("link", { name: "Roadmaps" }).focus();
        await user.tab();
        expect(document.activeElement).toBe(screen.getByRole("link", { name: "Reports" }));
        expect(shown()).toEqual(["Reports"]);
        await user.keyboard("{Escape}");
        expect(shown()).toEqual([]);
    });
});
