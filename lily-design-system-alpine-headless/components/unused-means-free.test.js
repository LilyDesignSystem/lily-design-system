// unused-means-free.test.js
// Unused means free (tasks.md P82-T2, spec/headless): a closed popup, a hidden tooltip, a collapsed panel or a paused
// carousel keeps no timers, intervals or document- and window-level listeners. Each audited snippet is mounted under
// Alpine at rest, with the timers faked and the document's and window's addEventListener watched, and nothing may be
// outstanding. Alpine is started first, outside the watch: its own document observer is Alpine's, not a component's.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import Alpine from "alpinejs";
import { mount, snippet } from "../test/mount.js";

beforeAll(async () => {
    await mount("toast", "");
});

let added = [];
beforeEach(() => {
    vi.useFakeTimers();
    added = [];
    for (const target of [document, window]) {
        const original = target.addEventListener.bind(target);
        vi.spyOn(target, "addEventListener").mockImplementation((type, listener, options) => {
            added.push(`${target === document ? "document" : "window"}:${type}`);
            original(type, listener, options);
        });
    }
});
afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    document.body.innerHTML = "";
});

describe("unused means free", () => {
    for (const slug of [
        "accordion-checkbox",
        "combobox",
        "tooltip",
        "toast",
        "timeout-dialog",
        "carousel",
        "dropdown-menu",
        "context-menu",
    ])
        it(`${slug} at rest keeps no timers and no document or window listeners`, async () => {
            document.body.innerHTML = snippet(slug);
            await vi.advanceTimersByTimeAsync(0);
            expect(vi.getTimerCount()).toBe(0);
            expect(added).toEqual([]);
        });

    it("the combobox listens for an outside click only while open", async () => {
        const removed = [];
        const original = document.removeEventListener.bind(document);
        vi.spyOn(document, "removeEventListener").mockImplementation((type, listener, options) => {
            removed.push(type);
            original(type, listener, options);
        });
        document.body.innerHTML = snippet("combobox");
        await vi.advanceTimersByTimeAsync(0);
        const state = Alpine.$data(document.querySelector(".combobox"));
        state.open = true;
        await vi.advanceTimersByTimeAsync(0);
        expect(added).toEqual(["document:click"]);
        state.open = false;
        await vi.advanceTimersByTimeAsync(0);
        expect(removed).toEqual(["click"]);
    });
});
