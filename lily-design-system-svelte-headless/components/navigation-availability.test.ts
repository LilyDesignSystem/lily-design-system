import { createRawSnippet } from "svelte";
import { fireEvent, render, screen } from "@testing-library/svelte";
import { expect, test, vi } from "vitest";
import NestBackButton from "./NestBackButton/NestBackButton.svelte";
import NestButton from "./NestButton/NestButton.svelte";
import RailNav from "./RailNav/RailNav.svelte";
import RailLink from "./RailLink/RailLink.svelte";
import TreeNav from "./TreeNav/TreeNav.svelte";
import TreeLink from "./TreeLink/TreeLink.svelte";
import TreeListItem from "./TreeListItem/TreeListItem.svelte";
import FileManager from "./FileManager/FileManager.svelte";

const children = createRawSnippet(() => ({ render: () => "<span>Projects</span>" }));

for (const [name, Component] of [
    ["NestButton", NestButton],
    ["NestBackButton", NestBackButton],
] as const) {
    test(`${name} cancels before a native listener on the button`, () => {
        const received = vi.fn();
        const { container } = render(Component, {
            props: { children, onclick: (event: MouseEvent) => event.preventDefault() },
        });
        container
            .querySelector("button")!
            .addEventListener("click", (event) => received(event.defaultPrevented));
        container.querySelector("span")!.click();
        expect(received.mock.calls).toEqual([[true]]);
    });
    test(`${name} blocks nested clicks while aria-disabled`, () => {
        const onclick = vi.fn();
        const { container } = render(Component, {
            props: { children, "aria-disabled": "true", onclick },
        });
        container.querySelector("span")!.click();
        expect(onclick).not.toHaveBeenCalled();
    });
}

test("an explicit rail link name also supplies the visible caption and compact tooltip", () => {
    const { container } = render(RailLink, {
        props: { label: "  ", href: "/projects", "aria-label": "Projects", initials: "P" },
    });
    expect(container.querySelector(".rail-link-label")?.textContent?.trim()).toBe("Projects");
    expect(container.querySelector(".rail-link-tooltip")?.textContent?.trim()).toBe("Projects");
});

test("a disabled rail cannot fold until enabled", async () => {
    const { rerender } = render(RailNav, {
        props: {
            label: "Main",
            expandLabel: "Expand",
            collapseLabel: "Collapse",
            children,
            "aria-disabled": "true",
        },
    });
    const nav = screen.getByRole("navigation");
    await fireEvent.click(screen.getByRole("button"));
    expect(nav.getAttribute("data-state")).toBe("expanded");
    await rerender({ "aria-disabled": "false" });
    await fireEvent.click(screen.getByRole("button"));
    expect(nav.getAttribute("data-state")).toBe("compact");
});

test("a blank tree link label leaves the link text in charge of naming", () => {
    render(TreeLink, { props: { href: "/projects", label: "  ", children } });
    const link = screen.getByRole("link", { name: "Projects" });
    expect(link.hasAttribute("aria-label")).toBe(false);
});
test("a tree labelled by an external heading omits a blank local name", () => {
    render(TreeNav, { props: { label: "  ", "aria-labelledby": "heading", children } });
    expect(screen.getByRole("navigation").hasAttribute("aria-label")).toBe(false);
});
test("a file region labelled by an external heading omits a blank local name", () => {
    render(FileManager, { props: { label: "  ", "aria-labelledby": "heading", children } });
    expect(screen.getByRole("region").hasAttribute("aria-label")).toBe(false);
});

test("tree expansion waits for composition and respects cancelled keys", async () => {
    const onkeydown = vi.fn((event: KeyboardEvent) => {
        if (event.shiftKey) event.preventDefault();
    });
    render(TreeListItem, { props: { label: "Projects", children, expanded: false, onkeydown } });
    const item = screen.getByRole("treeitem");
    for (const init of [{ isComposing: true }, { keyCode: 229 }, { shiftKey: true }]) {
        await fireEvent.keyDown(item, { key: "ArrowRight", ...init });
        expect(item.getAttribute("aria-expanded")).toBe("false");
    }
    await fireEvent.keyDown(item, { key: "ArrowRight" });
    expect(item.getAttribute("aria-expanded")).toBe("true");
    expect(onkeydown).toHaveBeenCalledTimes(4);
});

test("expanding again focuses the first usable direct child", async () => {
    const rows = createRawSnippet(() => ({
        render: () =>
            '<ul role="group"><li role="treeitem" tabindex="-1" aria-disabled="true">Unavailable</li><li role="treeitem" tabindex="-1">Open</li></ul>',
    }));
    render(TreeListItem, { props: { label: "Projects", children: rows, expanded: true } });
    const parent = screen.getByRole("treeitem", { name: "Projects" });
    parent.focus();
    await fireEvent.keyDown(parent, { key: "ArrowRight" });
    expect(document.activeElement).toBe(screen.getByText("Open"));
});
