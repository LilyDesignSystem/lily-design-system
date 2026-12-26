// bin/benchmark-controls.mjs -- is a benchmark case worth reading? (tasks.md P100-T7). A fast time can mean that nothing was
// measured: an empty grid scrolls beautifully. bin/benchmark fails a case whose controls do not hold, and marks one whose
// runs disagree. Tested by bin/benchmark.test.

/** Runs of one case may differ by this much before its mean says little. */
export const UNEVEN = 2;

/**
 * Why a grid case measured nothing, or null. `given` is how many rows the grid was given, `drawn` how many it drew,
 * `virtual` whether it should draw only the rows in view, and `moved` how many pixels it scrolled (scroll cases only).
 * With `grid` the counts are required, so a case cannot drop its controls by leaving them out.
 */
export function controlFailure(result, { grid = false, scroll = false } = {}) {
    if (!grid) return null;
    const { given, drawn, virtual, moved } = result;
    if (!Number.isFinite(given) || !Number.isFinite(drawn)) return "no row counts were recorded";
    if (drawn === 0) return "no rows were drawn";
    if (virtual && drawn >= given) return `virtualized, but all ${given} rows were drawn`;
    if (!virtual && drawn !== given) return `${drawn} of ${given} rows were drawn`;
    if (scroll && !(moved > 0)) return "the scroll did not move";
    return null;
}

/** The fastest and slowest run of a case, and whether they differ by more than UNEVEN times. */
export function runSpread(runs) {
    if (!runs?.length) return { uneven: false };
    const min = Math.min(...runs);
    const max = Math.max(...runs);
    return { min, max, uneven: max > min * UNEVEN };
}
