// Pressed and focused stay distinct under forced colours, in every reference theme (the Roadmaps DHCW tracker, "Keep pressed
// and focused states distinct in forced colours"; tasks.md P87-T15). A segmented control: one option pressed, another with
// keyboard focus. The pressed one is a filled block (SelectedItem), the focused one a ring (Highlight outline), and the
// focused one is not filled. Chromium only: forced colours are emulated through its DevTools protocol.
import { afterAll, afterEach, beforeAll, expect, test } from "vitest";
import { cdp, server, userEvent } from "vitest/browser";

const chromium = server.browser === "chromium";
const themes = import.meta.glob("../../themes/*.css", {
    query: "?raw",
    import: "default",
    eager: true,
}) as Record<string, string>;
const names = Object.keys(themes).sort();

let style: HTMLStyleElement | undefined;
beforeAll(async () => {
    if (chromium)
        await cdp().send("Emulation.setEmulatedMedia", {
            features: [{ name: "forced-colors", value: "active" }],
        });
});
afterAll(async () => {
    if (chromium) await cdp().send("Emulation.setEmulatedMedia", { features: [] });
});
afterEach(() => {
    style?.remove();
    document.body.innerHTML = "";
});

test.skipIf(!chromium)("forced colours are on", () => {
    expect(matchMedia("(forced-colors: active)").matches).toBe(true);
});

test.skipIf(!chromium).each(names)(
    "%s: the pressed option is filled, the focused one ringed and not filled",
    async (path) => {
        style = document.createElement("style");
        style.textContent = themes[path];
        document.head.append(style);
        document.body.innerHTML = `
        <div role="group" aria-label="View">
            <button type="button" class="segment-group-item" id="list" aria-pressed="true">List</button>
            <button type="button" class="segment-group-item" id="board" aria-pressed="false">Board</button>
        </div>`;
        const pressed = document.getElementById("list")!;
        const focused = document.getElementById("board")!;
        await userEvent.keyboard("{Shift}");
        focused.focus();
        expect(focused.matches(":focus-visible")).toBe(true);
        const p = getComputedStyle(pressed);
        const f = getComputedStyle(focused);
        // The system's own selection colour, as the browser resolves it.
        const probe = document.createElement("div");
        probe.style.cssText = "forced-color-adjust: none; background-color: SelectedItem";
        document.body.append(probe);
        const selected = getComputedStyle(probe).backgroundColor;
        // The pressed option is filled with it; the focused one is not.
        expect(p.backgroundColor).toBe(selected);
        expect(f.backgroundColor).not.toBe(selected);
        // A ring on the focused one, none on the pressed one.
        expect(f.outlineStyle).not.toBe("none");
        expect(parseFloat(f.outlineWidth)).toBeGreaterThanOrEqual(2);
        expect(p.outlineStyle === "none" || parseFloat(p.outlineWidth) === 0).toBe(true);
        // Pressed and focused together: still filled, and ringed.
        pressed.focus();
        const both = getComputedStyle(pressed);
        expect(both.backgroundColor).toBe(p.backgroundColor);
        expect(both.outlineStyle).not.toBe("none");
    },
);
