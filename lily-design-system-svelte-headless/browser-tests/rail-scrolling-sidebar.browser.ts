// A folded rail that scrolls (tasks.md P85-T12). The stylesheet under test is the one in the recipe's own comment.
import { afterEach, beforeEach, expect, test } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { page, userEvent } from "vitest/browser";
import recipe from "../../recipes/rail-nav/scrolling-sidebar.html?raw";
import light from "../../themes/light.css?raw";
import Fixture from "./RailSidebarFixture.svelte";

const css = recipe.match(/\/\* Stylesheet \*\/([\s\S]*?)\/\* End of stylesheet \*\//)![1];
let mounted: object | undefined;

beforeEach(async () => {
    await page.viewport(400, 400);
    for (const text of [light, css]) {
        const style = document.head.appendChild(document.createElement("style"));
        style.dataset.test = "";
        style.textContent = text;
    }
    mounted = mount(Fixture, { target: document.body });
    flushSync();
    await userEvent.hover(document.querySelector("button")!);
});

afterEach(() => {
    if (mounted) unmount(mounted);
    mounted = undefined;
    document.head.querySelectorAll("style[data-test]").forEach((style) => style.remove());
    document.body.innerHTML = "";
});

const rail = () => document.querySelector<HTMLElement>(".rail-nav")!;
const link = (n: number) => document.querySelector<HTMLElement>(`a[href="#link-${n}"]`)!;
const label = (n: number) => link(n).nextElementSibling as HTMLElement;
const open = () => document.querySelectorAll(".rail-link-tooltip:popover-open");
const middle = (el: Element) => {
    const box = el.getBoundingClientRect();
    return (box.top + box.bottom) / 2;
};

/** The label is drawn whole, outside the rail, level with its link. */
async function beside(n: number) {
    // WebKit scrolls to a focused link a frame later; until then the label can be level with its link, both out of sight.
    await expect.poll(() => middle(link(n)) > 0 && middle(link(n)) < innerHeight).toBe(true);
    await expect.poll(() => Math.abs(middle(label(n)) - middle(link(n)))).toBeLessThan(3);
    const box = label(n).getBoundingClientRect();
    const icon = link(n).getBoundingClientRect();
    expect(box.left >= icon.right - 1 || box.right <= icon.left + 1).toBe(true);
    expect(box.left).toBeGreaterThanOrEqual(0);
    expect(box.right).toBeLessThanOrEqual(innerWidth);
    const hit = document.elementFromPoint((box.left + box.right) / 2, middle(label(n)));
    expect(hit).toBe(label(n));
}

test("the rail scrolls, not the page, and the label is not cut off by it", async () => {
    expect(rail().scrollHeight).toBeGreaterThan(rail().clientHeight);
    expect(rail().clientHeight).toBeLessThanOrEqual(innerHeight);
    await userEvent.hover(link(2));
    await beside(2);
    await expect.poll(() => open().length).toBe(1);
});

test("the pointer crosses to the label, which stays; Escape hides it", async () => {
    await userEvent.hover(link(2));
    await beside(2);
    await userEvent.hover(label(2));
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(label(2).matches(":popover-open")).toBe(true);
    await userEvent.keyboard("{Escape}");
    expect(open()).toHaveLength(0);
});

test("focus on a link further down scrolls to it and shows its label beside it; Escape keeps focus", async () => {
    link(1).focus();
    await userEvent.keyboard("{ArrowDown}");
    link(25).focus();
    await expect.poll(() => rail().scrollTop).toBeGreaterThan(0);
    await expect.poll(() => open().length).toBe(1);
    await beside(25);
    await userEvent.keyboard("{Escape}");
    expect(open()).toHaveLength(0);
    expect(document.activeElement).toBe(link(25));
});

// The browser places the label before it scrolls to the link, when neither fits on the screen. A label that could flip
// upwards did, and WebKit kept it there: 43px above its link, on every jump (tasks.md P85-T36).
for (const n of [9, 12, 25, 30])
    test(`a jump from the first link straight to link ${n}, out of sight, puts its label beside it`, async () => {
        link(1).focus();
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        link(n).focus();
        await expect.poll(() => label(n).matches(":popover-open")).toBe(true);
        await beside(n);
    });

test("the label follows its link when the rail scrolls, and is not left behind once the link is out of sight", async () => {
    link(1).focus();
    await userEvent.keyboard("{ArrowDown}");
    link(6).focus();
    await beside(6);
    rail().scrollTop += 40;
    await beside(6);
    rail().scrollTop = rail().scrollHeight;
    await expect.poll(() => link(6).getBoundingClientRect().bottom).toBeLessThan(0);
    // Wherever it is now, none of it is drawn on the screen.
    await expect
        .poll(() => {
            const box = label(6).getBoundingClientRect();
            return box.bottom <= 0 || !label(6).checkVisibility({ visibilityProperty: true });
        })
        .toBe(true);
});

test("a label is in its link's language", () => {
    expect(label(3).matches(":lang(cy)")).toBe(true);
    expect(link(3).matches(":lang(cy)")).toBe(true);
    expect(label(2).matches(":lang(cy)")).toBe(false);
});
