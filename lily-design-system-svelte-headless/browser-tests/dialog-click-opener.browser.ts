// Focus goes back to the button that opened a modal dialog even when the click did not focus it, as in Safari, where
// document.activeElement is the body when the dialog opens (the Roadmaps audit, tasks.md P87-T14). The fixture's button
// refuses focus on mousedown, so every engine behaves as Safari does.
import { afterEach, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { mount, unmount } from "svelte";
import Fixture from "./DialogClickOpenerFixture.svelte";

let app: ReturnType<typeof mount> | undefined;
afterEach(() => {
    if (app) unmount(app);
    app = undefined;
    document.body.innerHTML = "";
});

test("a click that does not focus the opener still gets focus back to it", async () => {
    const target = document.createElement("div");
    document.body.append(target);
    app = mount(Fixture, { target });
    const opener = document.getElementById("opener")!;
    await userEvent.click(opener);
    await expect.poll(() => document.querySelector("dialog")?.open).toBe(true);
    expect(document.activeElement).not.toBe(opener);
    await userEvent.click(document.getElementById("inside")!);
    await expect.poll(() => document.querySelector("dialog")).toBe(null);
    expect(document.activeElement).toBe(opener);
});

test("Escape after such a click also returns focus to the opener", async () => {
    const target = document.createElement("div");
    document.body.append(target);
    app = mount(Fixture, { target });
    const opener = document.getElementById("opener")!;
    await userEvent.click(opener);
    await expect.poll(() => document.querySelector("dialog")?.open).toBe(true);
    await userEvent.keyboard("{Escape}");
    await expect.poll(() => document.querySelector("dialog")).toBe(null);
    expect(document.activeElement).toBe(opener);
});
