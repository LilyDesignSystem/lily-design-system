import { mkdirSync, writeFileSync } from "node:fs";
import { Bench } from "tinybench";
import { mount, unmount } from "svelte";
import { test } from "vitest";

import { latencySummary } from "./latency";
import RenderFixture from "./RenderFixture.svelte";

const CASES = [
    "native-button",
    "lily-button",
    "native-input",
    "lily-input",
    "native-listbox",
    "lily-listbox",
    "native-table",
    "lily-table",
] as const;

test("render and unmount distributions", { timeout: 120_000 }, async () => {
    const results: Record<string, { mean: number; p95: number; max: number; samples: number }> = {};

    for (const variant of CASES) {
        const bench = new Bench({
            retainSamples: true,
            iterations: 10,
            time: 400,
            warmupTime: 100,
        });
        bench.add(variant, async () => {
            const target = document.createElement("div");
            document.body.append(target);
            const component = mount(RenderFixture, { target, props: { variant } });
            await unmount(component);
            target.remove();
        });
        await bench.run();
        const result = bench.tasks[0].result;
        if (result.state === "errored") throw result.error;
        if (result.state !== "completed" || !result.latency.samples)
            throw new Error(`${variant}: missing latency samples`);
        const { latency } = result;
        const samples = result.latency.samples;
        results[variant] = {
            mean: latency.mean,
            ...latencySummary(samples),
            samples: latency.samplesCount,
        };
    }

    mkdirSync("reports", { recursive: true });
    writeFileSync("reports/render-benchmark.json", `${JSON.stringify(results, null, 2)}\n`);
});
