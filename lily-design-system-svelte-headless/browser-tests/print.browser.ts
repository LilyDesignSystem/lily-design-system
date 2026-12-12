// Print keeps a named <details> group whole, in a real browser (tasks.md P72-T2): jsdom has no group exclusivity, so only
// a browser shows opening one member closing the other.
import { flushSync, mount, unmount } from "svelte";
import { afterEach, expect, test } from "vitest";
import DetailsGroupFixture from "./DetailsGroupFixture.svelte";

let mounted: Record<string, unknown> | undefined;

afterEach(async () => {
    if (mounted) await unmount(mounted);
    mounted = undefined;
});

const print = (name: "beforeprint" | "afterprint") => window.dispatchEvent(new Event(name));
const states = () =>
    Array.from(document.querySelectorAll("details"), (d) => [d.open, d.getAttribute("name")]);

test("the browser does close one member when another opens", () => {
    mounted = mount(DetailsGroupFixture, { target: document.body, props: {} });
    flushSync();
    const [first, second] = document.querySelectorAll("details");
    second.open = true;
    expect(first.open).toBe(false);
});

test("print opens every member of a named group, and puts the group back afterwards", () => {
    mounted = mount(DetailsGroupFixture, { target: document.body, props: {} });
    flushSync();
    expect(states()).toEqual([
        [true, "chapters"],
        [false, "chapters"],
    ]);
    print("beforeprint");
    expect(states().map(([open]) => open)).toEqual([true, true]);
    print("afterprint");
    expect(states()).toEqual([
        [true, "chapters"],
        [false, "chapters"],
    ]);
});
