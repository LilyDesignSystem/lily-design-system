"use client";

// Small hooks the React compositions share (tasks.md P96-T42), in place of the Svelte reference's MediaQuery and its
// blockSize attachment (block-size.ts).

import { useEffect, useState, type RefObject } from "react";

/** Whether a media query matches, kept up to date; false before the first browser render. */
export function useMediaQuery(query: string): boolean {
    const [matches, setMatches] = useState(false);
    useEffect(() => {
        const list = window.matchMedia(query);
        const update = () => setMatches(list.matches);
        update();
        list.addEventListener("change", update);
        return () => list.removeEventListener("change", update);
    }, [query]);
    return matches;
}

/**
 * The measured block size (height in a horizontal writing mode) of an element, border included, reported each time it
 * changes (tasks.md P96-T13, P96-T14). The app owns the numbers: it measures its own bars and hands the sizes to the
 * layout (AppShell) or to the root custom properties the themes read. An element that is not rendered (display: none,
 * as an empty StickyFooter is) measures 0.
 */
export function useBlockSize(
    ref: RefObject<HTMLElement | null>,
    report: (size: number) => void,
    deps: unknown[] = [],
): void {
    useEffect(() => {
        const node = ref.current;
        if (!node) return;
        const observer = new ResizeObserver(() => report(node.offsetHeight));
        observer.observe(node, { box: "border-box" });
        report(node.offsetHeight);
        return () => observer.disconnect();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, deps);
}
