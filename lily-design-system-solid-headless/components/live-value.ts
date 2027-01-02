// Writes an input's value only when what the box holds differs from it. A browser reports a half-typed number or date
// ("-", "1e", "1.", a date with one part) as blank, so writing that blank back would wipe what was typed.

import { createEffect, createMemo } from "solid-js";

/** A `ref` that keeps the input showing `read()`; `undefined` leaves the box to the person. */
export function liveValue(read: () => unknown): (element: HTMLInputElement) => void {
    let input: HTMLInputElement | undefined;
    createEffect(createMemo(read), (value) => {
        if (!input || value === undefined) return;
        const next = value === null ? "" : String(value);
        const shown = input.value;
        // "1.0" is the number 1: rewriting it would stop "1.05" being typed.
        const same =
            shown === next ||
            (input.type === "number" &&
                shown !== "" &&
                next !== "" &&
                Number(shown) === Number(next));
        if (!same) input.value = next;
    });
    return (element) => {
        input = element;
    };
}
