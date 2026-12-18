// A modal that leaves with motion stays modal until the motion has ended (tasks.md P85-T21): what is behind it takes no
// click and no focus meanwhile, a second press does not act twice, and focus goes where the changed page says.
import { afterEach, expect, test } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { commands, userEvent } from "vitest/browser";
import Fixture from "./LeavingDialogFixture.svelte";

type Page = { counts(): { deletes: number; behind: number; open: boolean } };
let mounted: Page | undefined;

afterEach(async () => {
    if (mounted) unmount(mounted);
    mounted = undefined;
    document.body.innerHTML = "";
    await commands.emulateMedia({ reducedMotion: null });
});

const button = (name: string) =>
    [...document.querySelectorAll("button")].find((el) => el.textContent === name)!;
const dialog = () => document.querySelector("dialog");

async function openFrom(name: string) {
    mounted = mount(Fixture, { target: document.body }) as Page;
    flushSync();
    button(name).focus();
    await userEvent.keyboard("{Enter}");
    expect(dialog()!.matches(":modal")).toBe(true);
}

/** Wait for the leaving animation to run, and hand it over paused, so the test decides when it ends. */
async function paused(): Promise<Animation> {
    await expect
        .poll(() =>
            dialog()!
                .getAnimations()
                .some((a) => a instanceof CSSAnimation),
        )
        .toBe(true);
    const animation = dialog()!
        .getAnimations()
        .find((a) => a instanceof CSSAnimation)!;
    animation.pause();
    return animation;
}

test("a double click deletes once and never reaches the page behind", async () => {
    await commands.emulateMedia({ reducedMotion: "no-preference" });
    await openFrom("Delete Ana");
    await userEvent.dblClick(button("Delete"));
    const animation = await paused();
    expect(dialog()!.matches(":modal")).toBe(true);
    // The page behind is inert: a click at its own place lands on the modal or its backdrop.
    const { width, height } = document.documentElement.getBoundingClientRect();
    expect(
        document.elementFromPoint(width - 2, Math.min(height, innerHeight) - 2)!.className,
    ).not.toBe("behind");
    button("Behind").focus();
    expect(document.activeElement).not.toBe(button("Behind"));
    animation.finish();
    await expect.poll(dialog).toBeNull();
    expect(mounted!.counts()).toEqual({ deletes: 1, behind: 0, open: false });
    // The opener went with its row, so focus goes to the heading.
    expect(button("Delete Ana")).toBeUndefined();
    expect(document.activeElement!.localName).toBe("h1");
});

test("Escape leaves with the same motion, and focus returns to the opener", async () => {
    await commands.emulateMedia({ reducedMotion: "no-preference" });
    await openFrom("Delete Ben");
    await userEvent.keyboard("{Escape}");
    const animation = await paused();
    expect(dialog()!.matches(":modal")).toBe(true);
    animation.finish();
    await expect.poll(dialog).toBeNull();
    expect(document.activeElement).toBe(button("Delete Ben"));
});

test("with reduced motion it closes at once", async () => {
    await commands.emulateMedia({ reducedMotion: "reduce" });
    await openFrom("Delete Ben");
    await userEvent.keyboard("{Escape}");
    await expect.poll(dialog).toBeNull();
    expect(document.activeElement).toBe(button("Delete Ben"));
});
