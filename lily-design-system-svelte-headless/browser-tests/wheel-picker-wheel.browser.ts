// WheelPicker turned by a real mouse wheel and a trackpad (tasks.md P96-T56, from the 2026-12-17 refresh of external
// design systems): a notched wheel scrolls in a few large steps, a trackpad in many small ones. Either way the wheel chooses
// once, when it settles, the option nearest the middle, and never reports each option it passes. The consumer's CSS here is
// the usual wheel look: a fixed height, scroll snapping to the centre, and padding so the first and last can reach it.
// Firefox fires scrollend after each notch and each trackpad step; before P96-T56 the picker reported every hour it passed.
// A pause longer than the settle time is a rest, and the picker rightly chooses there, so the tests count the pauses the page
// really saw: on a busy machine the notches can arrive far apart (tasks.md P96-T72).
// The engines scale a wheel event's delta differently, so the tests check direction and once-only, never a distance.
import { flushSync, mount, unmount } from "svelte";
import { afterEach, expect, test } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { WHEEL_SCROLL_SETTLE_MS } from "../components/WheelPicker/wheel-picker";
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

/** When the wheel moved: the time of each wheel, scroll and scrollend event. */
let moved: number[] = [];
/** How often the wheel came to rest: once at the end, and once for each pause as long as the settle time (less timer jitter). */
const rests = () =>
    1 + moved.slice(1).filter((at, i) => at - moved[i] >= WHEEL_SCROLL_SETTLE_MS - 10).length;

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
    const list = box.querySelector<HTMLElement>(".wheel-picker-list")!;
    moved = [];
    for (const type of ["wheel", "scroll", "scrollend"])
        list.addEventListener(type, () => moved.push(performance.now()));
    return { list, changes };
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
    // Long after the wheel stopped, nothing more is reported, and never more than one choice for each rest.
    await expect
        .poll(() => performance.now() - moved[moved.length - 1], { timeout: 5000 })
        .toBeGreaterThan(500);
    expect(changes.length, `choices for ${rests()} rests`).toBeLessThanOrEqual(rests());
    const last = changes[changes.length - 1];
    const chosen = list.querySelector('[aria-selected="true"]') as HTMLElement;
    expect(chosen.dataset.value).toBe(last);
    expect(middleOption(list)).toBe(last);
    return Number(last);
}

test("zoom and cancelled turns ignore a programmatic scroll, then normal selection resumes", async () => {
    const { list, changes } = picker("06");
    list.scrollTop += 120;
    await expect.poll(() => middleOption(list)).not.toBe("06");
    const turn = async (ctrlKey: boolean) => {
        list.dispatchEvent(new WheelEvent("wheel", { ctrlKey, deltaY: 40, cancelable: true }));
        await pause(WHEEL_SCROLL_SETTLE_MS + 50);
    };
    await turn(true);
    list.addEventListener("wheel", (event) => event.preventDefault(), { once: true });
    await turn(false);
    expect(changes).toEqual([]);
    expect(list.querySelector<HTMLElement>('[aria-selected="true"]')?.dataset.value).toBe("06");
    await turn(false);
    await expect.poll(() => changes).toEqual([middleOption(list)]);
});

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
