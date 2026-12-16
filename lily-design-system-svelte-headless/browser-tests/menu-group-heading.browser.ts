// MenuGroup shows its heading once with a Lily theme (the Roadmaps audit, 2026-12-16): Svelte renders
// .menu-group-heading, so the theme's ::before, which draws aria-label for ports without that element, must not draw it
// too. Loads the real DHCW Light stylesheet.
import { createRawSnippet, flushSync, mount, unmount } from "svelte";
import { afterEach, expect, test } from "vitest";
import css from "../../themes/united-kingdom-national-health-service-wales-dhcw-design-system.css?raw";
import MenuGroup from "../components/MenuGroup/MenuGroup.svelte";

let mounted: Record<string, unknown> | undefined;
let style: HTMLStyleElement | undefined;
afterEach(() => {
    if (mounted) unmount(mounted);
    mounted = undefined;
    style?.remove();
    document.body.innerHTML = "";
});

test("the heading is drawn once: by .menu-group-heading, not also by ::before", () => {
    style = document.createElement("style");
    style.textContent = css;
    document.head.append(style);
    const target = document.createElement("div");
    document.body.append(target);
    mounted = mount(MenuGroup, {
        target,
        props: {
            label: "Iaith",
            children: createRawSnippet(() => ({
                render: () => '<div role="menuitem">Cymraeg</div>',
            })),
        },
    });
    flushSync();
    const group = target.querySelector<HTMLElement>(".menu-group")!;
    const heading = group.querySelector<HTMLElement>(".menu-group-heading")!;
    expect(getComputedStyle(group, "::before").content).toBe("none");
    expect(getComputedStyle(heading).display).toBe("block");
    expect(heading.getBoundingClientRect().height).toBeGreaterThan(0);

    // A port without the heading element still gets one from ::before.
    const bare = document.createElement("div");
    bare.className = "menu-group";
    bare.setAttribute("aria-label", "Iaith");
    document.body.append(bare);
    expect(getComputedStyle(bare, "::before").content).toBe('"Iaith"');
});
