import { flushSync, mount, unmount } from "svelte";
import { expect, test, vi } from "vitest";
import { fromAction } from "./from-action.svelte.js";
import Subject from "./FromAction.test.svelte";

test("an action starts once, updates when its argument changes and stops with its element", () => {
    const said: string[] = [];
    const state = $state({ shown: true, value: "a", other: 0 });
    const action = vi.fn((_node: Element, first: string) => {
        // Read in the action's body: a bare attachment would start again when it changes.
        said.push(`start ${first} ${state.other}`);
        return {
            update: (next: string) => void said.push(`update ${next} ${state.other}`),
            destroy: () => void said.push("stop"),
        };
    });
    const subject = mount(Subject, {
        target: document.body,
        props: { state, attachment: fromAction(action, () => state.value) },
    });
    flushSync();
    expect(said).toEqual(["start a 0", "update a 0"]);

    state.other = 1;
    flushSync();
    expect(said).toHaveLength(2);

    state.value = "b";
    flushSync();
    expect(said.slice(2)).toEqual(["update b 1"]);

    state.shown = false;
    flushSync();
    expect(said.slice(3)).toEqual(["stop"]);
    expect(action).toHaveBeenCalledTimes(1);
    unmount(subject);
});

test("an action may return nothing, or nothing to update", () => {
    const state = $state({ shown: true });
    for (const result of [undefined, {}]) {
        const subject = mount(Subject, {
            target: document.body,
            props: { state, attachment: fromAction(() => result) },
        });
        flushSync();
        expect(() => unmount(subject)).not.toThrow();
    }
});
