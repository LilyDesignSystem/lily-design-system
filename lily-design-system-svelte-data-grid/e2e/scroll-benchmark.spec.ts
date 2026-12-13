import { test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";

// The scrolling benchmark (tasks.md P75-T8): scroll the grid one step per animation frame and time the frames, drawn in
// full and windowed (virtualize). Machine-dependent, so it runs only from `bin/benchmark --suite scroll`
// (LILY_SCROLL_BENCH=1), never in CI, and only in Chromium.
const FULL = [1000, 4000, 8000, 16000, 24000, 32000];
const VIRTUAL = [10000, 100000];
const STEP = 40; // pixels per frame: a brisk wheel or flick scroll
const FRAMES = 150;
const DROPPED = 25; // ms: a frame longer than one and a half 60 Hz frames was dropped

test.skip(!process.env.LILY_SCROLL_BENCH, "run with bin/benchmark --suite scroll");
test.describe.configure({ mode: "serial" });

// mean: the mean frame interval in ms (16.7 at 60 Hz with nothing dropped), the figure bin/benchmark compares with its
// baseline; p95: its 95th percentile; dropped: the share of frames longer than DROPPED.
const results: Record<string, { mean: number; p95: number; dropped: number }> = {};

// Each size at full speed and with the CPU slowed four times (Chromium's throttling), nearer a mid-range phone.
const cases = [1, 4].flatMap((slow) => [
    ...FULL.map((rows) => ({ rows, virtual: false, slow })),
    ...VIRTUAL.map((rows) => ({ rows, virtual: true, slow })),
]);

for (const { rows, virtual, slow } of cases) {
    const name = `scroll, ${rows.toLocaleString("en")} rows${virtual ? ", virtualized" : ""}${slow > 1 ? `, CPU ${slow}x slower` : ""}`;
    test(name, async ({ page, browserName }) => {
        test.skip(browserName !== "chromium", "Chromium only");
        test.setTimeout(240_000);
        await page.goto(`/?scroll=${rows}${virtual ? "&virtual" : ""}`);
        await page.locator(".data-grid").waitFor();
        if (slow > 1) {
            const cdp = await page.context().newCDPSession(page);
            await cdp.send("Emulation.setCPUThrottlingRate", { rate: slow });
        }
        const times = await page.evaluate(
            ({ virtual, STEP, FRAMES }) =>
                new Promise<number[]>((resolve) => {
                    const el = (
                        virtual
                            ? document.querySelector(".data-grid-scroll")
                            : document.getElementById("scroller")
                    ) as HTMLElement;
                    const stamps: number[] = [];
                    let down = true;
                    const frame = (t: number) => {
                        stamps.push(t);
                        // Back and forth, so a short grid is measured for as many frames as a long one.
                        if (down && el.scrollTop + el.clientHeight >= el.scrollHeight - 1)
                            down = false;
                        else if (!down && el.scrollTop <= 0) down = true;
                        el.scrollTop += down ? STEP : -STEP;
                        if (stamps.length <= FRAMES) requestAnimationFrame(frame);
                        else resolve(stamps);
                    };
                    // Two frames first, so the mount's own work is not counted.
                    requestAnimationFrame(() => requestAnimationFrame(frame));
                }),
            { virtual, STEP, FRAMES },
        );
        const gaps = times.slice(1).map((t, i) => t - times[i]);
        const sorted = [...gaps].sort((a, b) => a - b);
        const p95 = sorted[Math.floor(sorted.length * 0.95)];
        const dropped = gaps.filter((g) => g > DROPPED).length / gaps.length;
        const mean = gaps.reduce((a, b) => a + b, 0) / gaps.length;
        results[name] = {
            mean: Number(mean.toFixed(2)),
            p95: Number(p95.toFixed(2)),
            dropped: Number(dropped.toFixed(3)),
        };
    });
}

test.afterAll(() => {
    if (!Object.keys(results).length) return;
    mkdirSync("reports", { recursive: true });
    writeFileSync("reports/scroll-benchmark.json", JSON.stringify(results, null, 2) + "\n");
});
