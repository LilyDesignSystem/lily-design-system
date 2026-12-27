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
// baseline; p95: its 95th percentile; dropped: the share of frames longer than DROPPED; runs: one mean per fresh page of
// frames. given, drawn, virtual and moved are the controls: bin/benchmark fails a case that drew no rows, was not windowed
// when it should be, or did not scroll (tasks.md P100-T7).
const results: Record<
    string,
    {
        mean: number;
        p95: number;
        dropped: number;
        runs: number[];
        given: number;
        drawn: number;
        virtual: boolean;
        moved: number;
        windowShift: number;
    }
> = {};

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
        const runs: number[] = [];
        const gaps: number[] = [];
        const controls: { drawn: number; moved: number; windowShift: number }[] = [];
        const meanOf = (list: number[]) => list.reduce((a, b) => a + b, 0) / list.length;
        for (let run = 0; run < 3; run++) {
            await page.goto(`/?scroll=${rows}${virtual ? "&virtual" : ""}`);
            await page.locator(".data-grid").waitFor();
            if (run === 0 && slow > 1) {
                const cdp = await page.context().newCDPSession(page);
                await cdp.send("Emulation.setCPUThrottlingRate", { rate: slow });
            }
            const { times, moved, drawn, windowShift } = await page.evaluate(
                ({ virtual, STEP, FRAMES }) =>
                    new Promise<{
                        times: number[];
                        moved: number;
                        drawn: number;
                        windowShift: number;
                    }>((resolve) => {
                        const el = (
                            virtual
                                ? document.querySelector(".data-grid-scroll")
                                : document.getElementById("scroller")
                        ) as HTMLElement;
                        const firstRow = () =>
                            Number(
                                el.querySelector(
                                    ".data-table-body .data-table-row:not(.data-grid-spacer) .data-table-td",
                                )?.textContent,
                            );
                        const start = firstRow();
                        const stamps: number[] = [];
                        let down = true;
                        let moved = 0;
                        const frame = (t: number) => {
                            stamps.push(t);
                            // Back and forth, so a short grid is measured for as many frames as a long one.
                            if (down && el.scrollTop + el.clientHeight >= el.scrollHeight - 1)
                                down = false;
                            else if (!down && el.scrollTop <= 0) down = true;
                            const from = el.scrollTop;
                            el.scrollTop += down ? STEP : -STEP;
                            moved += Math.abs(el.scrollTop - from);
                            if (stamps.length <= FRAMES) requestAnimationFrame(frame);
                            else
                                resolve({
                                    times: stamps,
                                    windowShift: firstRow() - start,
                                    moved,
                                    drawn: document.querySelectorAll(
                                        ".data-table-body .data-table-row:not(.data-grid-spacer)",
                                    ).length,
                                });
                        };
                        // Two frames first, so the mount's own work is not counted.
                        requestAnimationFrame(() => requestAnimationFrame(frame));
                    }),
                { virtual, STEP, FRAMES },
            );
            const intervals = times.slice(1).map((t, i) => t - times[i]);
            if (
                !(moved > 0) ||
                !(drawn > 0) ||
                (virtual ? drawn >= rows || !(windowShift > 0) : drawn !== rows)
            )
                throw new Error("Grid did not draw or scroll the expected rows");
            runs.push(meanOf(intervals));
            gaps.push(...intervals);
            controls.push({ drawn, moved, windowShift });
        }
        const sorted = [...gaps].sort((a, b) => a - b);
        const p95 = sorted[Math.floor(sorted.length * 0.95)];
        const dropped = gaps.filter((g) => g > DROPPED).length / gaps.length;
        const mean = meanOf(gaps);
        results[name] = {
            mean: Number(mean.toFixed(2)),
            p95: Number(p95.toFixed(2)),
            dropped: Number(dropped.toFixed(3)),
            runs,
            given: rows,
            drawn: Math.min(...controls.map((c) => c.drawn)),
            virtual,
            moved: Math.min(...controls.map((c) => c.moved)),
            windowShift: Math.min(...controls.map((c) => c.windowShift)),
        };
    });
}

test.afterAll(() => {
    if (!Object.keys(results).length) return;
    mkdirSync("reports", { recursive: true });
    writeFileSync("reports/scroll-benchmark.json", JSON.stringify(results, null, 2) + "\n");
});
