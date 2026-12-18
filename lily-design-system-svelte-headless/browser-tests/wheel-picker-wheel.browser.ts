// WheelPicker turned by a real mouse wheel and a trackpad (tasks.md P96-T56, from the 2026-12-17 refresh of external
// design systems): a notched wheel scrolls in a few large steps, a trackpad in many small ones. Either way the wheel chooses
// once, when it settles, the option nearest the middle, and never reports each option it passes. The consumer's CSS here is
// the usual wheel look: a fixed height, scroll snapping to the centre, and padding so the first and last can reach it.
// Firefox fires scrollend after each notch and each trackpad step; before P96-T56 the picker reported every hour it passed.
// The engines scale a wheel event's delta differently, so the tests check direction and once-only, never a distance.
import { flushSync, mount, unmount } from "svelte";
import { afterEach, expect, test } from "vitest";
import { commands, userEvent } from "vitest/browser";
import WheelPicker from "../components/WheelPicker/WheelPicker.svelte";

const css = `
.wheel-picker-list { block-size: 200px; overflow-y: auto; scroll-snap-type: y mandatory; padding-block: 80px;
  box-sizing: border-box; }
.wheel-picker-option { block-size: 40px; scroll-snap-align: center; font: 16px/40px sans-serif; }
`;

let mounted: Record<string, unknown> | undefined;
let box: HTMLDivElement | undefined;
let style: HTMLStyleElement | undefined;

afterEach(() => {
    if (mounted) unmount(mounted);
    mounted = undefined;
    box?.remove();
    style?.remove();
});

const options = Array.from({ length: 24 }, (_, hour) => ({
    value: String(hour).padStart(2, "0"),
    label: String(hour).padStart(2, "0"),
}));

function picker(start: string) {
    style = document.createElement("style");
    style.textContent = css;
    document.head.append(style);
    box = document.createElement("div");
    document.body.append(box);
    const changes: string[] = [];
    mounted = mount(WheelPicker, {
        target: box,
        props: { label: "Hours", options, value: start, onChange: (v: string) => changes.push(v) },
    });
    flushSync();
    return { list: box.querySelector<HTMLElement>(".wheel-picker-list")!, changes };
}

// The option whose middle is nearest the list's middle, read from the page: what a sighted user sees chosen.
function middleOption(list: HTMLElement): string {
    const box = list.getBoundingClientRect();
    const centre = box.top + box.height / 2;
    let best = "";
    let distance = Infinity;
    for (const el of list.querySelectorAll<HTMLElement>('[role="option"]')) {
        const r = el.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - centre);
        if (d < distance) [best, distance] = [el.dataset.value!, d];
    }
    return best;
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function turn(steps: number, delta: number, gap: number) {
    for (let i = 0; i < steps; i++) {
        await commands.mouseWheel(0, delta);
        if (gap) await pause(gap);
    }
}

async function settled(list: HTMLElement, changes: string[]) {
    await expect.poll(() => changes.length, { timeout: 3000 }).toBeGreaterThan(0);
    // Long after the wheel stopped, nothing more is reported.
    await pause(500);
    expect(changes).toHaveLength(1);
    const chosen = list.querySelector('[aria-selected="true"]') as HTMLElement;
    expect(chosen.dataset.value).toBe(changes[0]);
    expect(middleOption(list)).toBe(changes[0]);
    return Number(changes[0]);
}

test("a notched mouse wheel: three notches down choose one later hour, once", async () => {
    const { list, changes } = picker("06");
    await userEvent.hover(list);
    await turn(3, 100, 60);
    expect(await settled(list, changes)).toBeGreaterThan(6);
});

test("a notched mouse wheel: up chooses an earlier hour", async () => {
    const { list, changes } = picker("12");
    await userEvent.hover(list);
    await turn(2, -100, 60);
    expect(await settled(list, changes)).toBeLessThan(12);
});

test("a trackpad: many small steps choose once, when the wheel settles", async () => {
    const { list, changes } = picker("06");
    await userEvent.hover(list);
    await turn(40, 4, 8);
    expect(await settled(list, changes)).toBeGreaterThan(6);
});
