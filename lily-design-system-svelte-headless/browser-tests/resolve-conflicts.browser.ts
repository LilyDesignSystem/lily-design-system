// Conflicts settled one by one in a modal (recipes/dialog/resolve-conflicts.html, tasks.md P85-T18): each decision removes
// the button that had focus, and focus must never fall back to the page or land on the next decision's button.
import { afterEach, beforeEach, expect, test } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { userEvent } from "vitest/browser";
import Fixture from "./ResolveConflictsFixture.svelte";

type Page = { result(): { left: string[]; kept: Record<string, string>; saves: number } };
let mounted: Page;

beforeEach(() => {
    mounted = mount(Fixture, { target: document.body }) as Page;
    flushSync();
});
afterEach(() => {
    unmount(mounted);
    document.body.innerHTML = "";
});

const button = (name: string) =>
    [...document.querySelectorAll("button")].find((el) => el.textContent === name)!;
const legend = () => document.activeElement?.querySelector("legend")?.textContent;

async function press(name: string) {
    button(name).focus();
    await userEvent.keyboard("{Enter}");
}

test("focus goes to the decision that took its place, the one before after the last, then the summary", async () => {
    await press("Keep yours: Phone");
    await expect.poll(legend).toBe("Ward");
    await press("Keep Ana's: Email");
    await expect.poll(legend).toBe("Ward");
    await press("Keep yours: Ward");
    await expect
        .poll(() => document.activeElement?.textContent?.trim())
        .toBe("Every change is settled. Nothing is saved yet.");
    // Save comes after the line, so it is the next thing read and tabbed to (Safari's Tab skips buttons by default).
    expect(
        document.activeElement!.compareDocumentPosition(button("Save")) &
            Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(mounted.result()).toEqual({
        left: [],
        kept: { Phone: "yours", Email: "theirs", Ward: "yours" },
        saves: 0,
    });
});

test("pressing Enter again at once settles nothing more, and does not save", async () => {
    await press("Keep yours: Phone");
    await userEvent.keyboard("{Enter}{Enter}");
    expect(mounted.result().left).toEqual(["Ward", "Email"]);
    await press("Keep yours: Ward");
    await press("Keep yours: Email");
    await userEvent.keyboard("{Enter}{Enter}");
    expect(mounted.result().saves).toBe(0);
});
