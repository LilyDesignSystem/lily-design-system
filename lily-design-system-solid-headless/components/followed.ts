// followed — an effect's compute that passes a change on only when what it reads has changed. Internal.
//
// Solid 2 runs an effect's callback again whenever its compute runs, even to the same result, and replacing any prop
// (a new `class`, a spread object, another field of the same store) runs the compute. An effect that re-opens a popup,
// restarts a timer or copies a prop into local state must not do that for a value that stayed the same.
import { createMemo } from "solid-js";

function same(a: unknown, b: unknown): boolean {
    if (Object.is(a, b)) return true;
    const list = Array.isArray(a) && Array.isArray(b);
    const record = !list && plain(a) && plain(b);
    if (!list && !record) return false;
    const keys = Object.keys(a as object);
    return (
        keys.length === Object.keys(b as object).length &&
        keys.every((key) =>
            Object.is((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key]),
        )
    );
}

function plain(value: unknown): boolean {
    return (
        typeof value === "object" &&
        value !== null &&
        Object.getPrototypeOf(value) === Object.prototype
    );
}

/** Arrays and plain objects are compared one level deep, anything else with Object.is. */
export function followed<T>(read: () => T): () => T {
    return createMemo(read, { equals: same }) as () => T;
}
