import { render, screen } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { expect, test } from "vitest";
import Icon from "./Icon/Icon.svelte";
import Avatar from "./Avatar/Avatar.svelte";
import AvatarGroup from "./AvatarGroup/AvatarGroup.svelte";
import Emoji from "./Emoji/Emoji.svelte";
const children = createRawSnippet(() => ({ render: () => "<span>AB</span>" }));

test("decorative mode removes stale image semantics and restores them when the icon becomes meaningful", async () => {
    const { rerender } = render(Icon, {
        props: { children, label: "Saved", "aria-label": "Saved locally", "aria-hidden": false },
    });
    const icon = screen.getByRole("img", { name: "Saved locally" });
    await rerender({ decorative: true, "aria-labelledby": "status-title" });
    expect(icon.hasAttribute("role")).toBe(false);
    expect(icon.getAttribute("aria-hidden")).toBe("true");
    expect(icon.hasAttribute("aria-label")).toBe(false);
    expect(icon.hasAttribute("aria-labelledby")).toBe(false);
    expect(screen.queryByRole("img")).toBeNull();
    await rerender({ decorative: false, "aria-labelledby": undefined, "aria-label": "  " });
    expect(screen.getByRole("img", { name: "Saved" })).toBe(icon);
});
test("the avatar name survives a blank forwarded label and changes when a name is supplied", async () => {
    const { rerender } = render(Avatar, {
        props: { children, alt: "Avery Brown", "aria-label": "  " },
    });
    const avatar = screen.getByRole("img", { name: "Avery Brown" });
    await rerender({ "aria-label": "Avery Brown, reviewer" });
    expect(screen.getByRole("img", { name: "Avery Brown, reviewer" })).toBe(avatar);
});
test("a named emoji keeps its translation when an empty override is forwarded", () => {
    render(Emoji, { props: { emoji: "✓", label: "Completed", "aria-label": " " } });
    expect(screen.getByRole("img", { name: "Completed" }).textContent).toBe("✓");
});
test("blank group and overflow labels leave no empty attributes or badge", async () => {
    const { rerender } = render(AvatarGroup, {
        props: { label: " ", overflowLabel: " ", children },
    });
    const group = screen.getByRole("group");
    expect(group.hasAttribute("aria-label")).toBe(false);
    expect(group.querySelector(".avatar-group-overflow")).toBeNull();
    await rerender({ label: "Reviewers", overflowLabel: "and 2 more", "aria-label": " " });
    expect(screen.getByRole("group", { name: "Reviewers" })).toBe(group);
    expect(group.lastElementChild?.textContent).toBe("and 2 more");
});
