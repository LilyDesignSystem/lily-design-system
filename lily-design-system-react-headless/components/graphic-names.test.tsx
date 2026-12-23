import { render, screen } from "@testing-library/react";
import { test, expect } from "vitest";
import Avatar from "./Avatar";
import AvatarGroup from "./AvatarGroup";
import Icon from "./Icon";
import Emoji from "./Emoji";
import Sparkline from "./Sparkline";

test("decorative icons clear stale image attributes and become meaningful again", () => {
    const view = (decorative: boolean) => (
        <Icon
            decorative={decorative}
            role="img"
            label="Saved"
            aria-label="Saved locally"
            aria-labelledby={decorative ? "heading" : undefined}
            aria-hidden={false}
        >
            ✓
        </Icon>
    );
    const { rerender } = render(view(false));
    const icon = screen.getByRole("img", { name: "Saved locally" });
    rerender(view(true));
    expect(icon.getAttribute("aria-hidden")).toBe("true");
    for (const name of ["role", "aria-label", "aria-labelledby"])
        expect(icon.hasAttribute(name)).toBe(false);
    rerender(view(false));
    expect(screen.getByRole("img", { name: "Saved locally" })).toBe(icon);
});
test("a sparkline with too few readings exposes only its explanation until data returns", () => {
    const view = (count: number) => (
        <Sparkline
            label="Orders increased"
            pointCount={count}
            minimumPoints={3}
            insufficientLabel="Waiting for data"
            aria-label="May orders increased"
            aria-labelledby={count < 3 ? "heading" : undefined}
            role="img"
        >
            Graph
        </Sparkline>
    );
    const { rerender } = render(view(4));
    const chart = screen.getByRole("img", { name: "May orders increased" });
    rerender(view(1));
    expect(screen.queryByRole("img")).toBeNull();
    expect(chart.textContent).toBe("Waiting for data");
    for (const key of ["aria-label", "aria-labelledby", "role"])
        expect(chart.hasAttribute(key)).toBe(false);
    rerender(view(3));
    expect(screen.getByRole("img", { name: "May orders increased" })).toBe(chart);
    expect(chart.textContent).toBe("Graph");
});
test("an avatar retains its alternative text when a blank name is forwarded", () => {
    render(
        <Avatar
            alt="Alex Lee"
            aria-label=" "
        >
            AL
        </Avatar>,
    );
    expect(screen.getByRole("img", { name: "Alex Lee" }).textContent).toBe("AL");
});
test("a named emoji preserves its translated description", () => {
    render(
        <Emoji
            emoji="☀️"
            label="Soleil"
            aria-label=" "
        />,
    );
    expect(screen.getByRole("img", { name: "Soleil" }).textContent).toBe("☀️");
});
test("blank overflow text adds no empty badge or name to an avatar group", () => {
    const { rerender } = render(
        <AvatarGroup
            label=" "
            overflowLabel=" "
        >
            AL
        </AvatarGroup>,
    );
    const group = screen.getByRole("group");
    expect(group.hasAttribute("aria-label")).toBe(false);
    expect(group.children.length).toBe(0);
    rerender(
        <AvatarGroup
            label="Reviewers"
            aria-label=" "
            overflowLabel="Two more"
        >
            AL
        </AvatarGroup>,
    );
    expect(screen.getByRole("group", { name: "Reviewers" }).lastElementChild?.textContent).toBe(
        "Two more",
    );
});
