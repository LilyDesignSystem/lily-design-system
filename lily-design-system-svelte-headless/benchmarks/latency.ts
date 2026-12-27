// Nearest-rank p95, in the same units as Tinybench's retained latency samples.
export function latencySummary(samples: readonly number[]) {
    if (!samples.length) throw new Error("No latency samples");
    const sorted = [...samples].sort((a, b) => a - b);
    return { p95: sorted[Math.ceil(0.95 * sorted.length) - 1], max: sorted[sorted.length - 1] };
}
