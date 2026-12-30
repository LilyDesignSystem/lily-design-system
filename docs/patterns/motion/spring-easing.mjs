#!/usr/bin/env node
// A spring drawn as CSS `linear()` (docs/patterns/motion, tasks.md P92-T1). Yours to copy: no Lily component ships or
// needs it. Run it for the six standard springs, or import springEasing() for your own.

/** Material 3's "standard" motion springs, from AndroidX StandardMotionTokens (read 2026-12-30). */
export const SPRINGS = {
    // Spatial: movement and size. Damping below 1, so it may pass its target a little.
    "spatial-fast": { damping: 0.9, stiffness: 1400 },
    "spatial-default": { damping: 0.9, stiffness: 700 },
    "spatial-slow": { damping: 0.9, stiffness: 300 },
    // Effects: colour and opacity. Critically damped, so it never passes its target.
    "effects-fast": { damping: 1, stiffness: 3800 },
    "effects-default": { damping: 1, stiffness: 1600 },
    "effects-slow": { damping: 1, stiffness: 800 },
};

/** How near its target the spring must stay to count as settled. */
const SETTLED = 0.001;

/**
 * A unit mass on a spring, released at rest one unit from its target.
 * `damping` is the damping ratio, above 0 and at most 1; `stiffness` is above 0.
 * Returns the duration in milliseconds and the CSS easing that goes with it.
 */
export function springEasing({ damping, stiffness }, points = 40) {
    if (!(damping > 0 && damping <= 1)) throw new RangeError("damping must be above 0, at most 1");
    if (!(stiffness > 0)) throw new RangeError("stiffness must be above 0");
    const w = Math.sqrt(stiffness);
    const wd = w * Math.sqrt(1 - damping * damping);
    const at =
        damping === 1
            ? (t) => 1 - Math.exp(-w * t) * (1 + w * t)
            : (t) =>
                  1 -
                  Math.exp(-damping * w * t) *
                      (Math.cos(wd * t) + ((damping * w) / wd) * Math.sin(wd * t));
    // The distance still to go, at its worst, from time t on.
    const left =
        damping === 1
            ? (t) => Math.exp(-w * t) * (1 + w * t)
            : (t) => Math.exp(-damping * w * t) / Math.sqrt(1 - damping * damping);
    let low = 0;
    let high = 1;
    while (left(high) > SETTLED) high *= 2;
    for (let i = 0; i < 50; i++) {
        const middle = (low + high) / 2;
        if (left(middle) > SETTLED) low = middle;
        else high = middle;
    }
    const seconds = high;
    const values = Array.from({ length: points + 1 }, (_, i) =>
        i === points ? 1 : Number(at((seconds * i) / points).toFixed(4)),
    );
    return { duration: Math.round(seconds * 1000), values, easing: `linear(${values.join(", ")})` };
}

/** The custom properties for every spring in `springs`. */
export function springProperties(springs = SPRINGS) {
    const lines = Object.entries(springs).flatMap(([name, spring]) => {
        const { duration, easing } = springEasing(spring);
        return [`  --spring-${name}-duration: ${duration}ms;`, `  --spring-${name}: ${easing};`];
    });
    return `:root {\n${lines.join("\n")}\n}\n`;
}

if (process.argv[1]?.endsWith("spring-easing.mjs")) process.stdout.write(springProperties());
