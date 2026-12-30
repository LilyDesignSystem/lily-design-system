// docs/patterns/motion/spring-easing.mjs (tasks.md P92-T1).
import test from "node:test";
import assert from "node:assert/strict";

import { SPRINGS, springEasing, springProperties } from "../docs/patterns/motion/spring-easing.mjs";

test("an effects spring never passes its target, and a spatial spring does", () => {
    for (const [name, spring] of Object.entries(SPRINGS)) {
        const { values } = springEasing(spring);
        const peak = Math.max(...values);
        if (name.startsWith("effects")) assert.equal(peak, 1, name);
        else assert.ok(peak > 1 && peak < 1.01, `${name} peaks at ${peak}`);
    }
});

test("every curve starts at 0, ends at 1 and arrives there smoothly", () => {
    for (const [name, spring] of Object.entries(SPRINGS)) {
        const { values } = springEasing(spring);
        assert.equal(values[0], 0, name);
        assert.equal(values.at(-1), 1, name);
        assert.ok(Math.abs(values.at(-2) - 1) <= 0.002, `${name} jumps at the end`);
    }
});

test("a stiffer spring is quicker", () => {
    for (const kind of ["spatial", "effects"]) {
        const [fast, normal, slow] = ["fast", "default", "slow"].map(
            (speed) => springEasing(SPRINGS[`${kind}-${speed}`]).duration,
        );
        assert.ok(fast < normal && normal < slow, `${kind}: ${fast} ${normal} ${slow}`);
    }
});

test("a spring that would never settle is refused", () => {
    for (const bad of [
        { damping: 0, stiffness: 1 },
        { damping: 1.1, stiffness: 1 },
        { damping: 1, stiffness: 0 },
    ])
        assert.throws(() => springEasing(bad), RangeError);
});

test("the properties name a duration and a curve for each spring", () => {
    const css = springProperties();
    for (const name of Object.keys(SPRINGS)) {
        assert.match(css, new RegExp(`--spring-${name}-duration: \\d+ms;`));
        assert.match(css, new RegExp(`--spring-${name}: linear\\(0, `));
    }
});
