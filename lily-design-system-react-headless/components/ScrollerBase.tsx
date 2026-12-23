// ScrollerBase component
//
// A low-level scroll-position tracking primitive for scrollytelling. Renders
// a <div> whose direct children are treated as steps; reports the index of
// the currently active step (via IntersectionObserver) and the overall
// scroll progress (0 at the top of the scroller, 1 at the bottom) through
// optional callbacks.
//
// The trigger line for "active step" is positioned at `offset` * viewport
// height from the top of the viewport (0=top, 0.5=center, 1=bottom).
//
// Props:
//   className   — string, optional. CSS class name.
//   label       — string, optional. Accessible label for the scrollable region.
//   offset      — number, default 0.5. Trigger position within the viewport.
//   onIndexChange    — callback, optional. Called when the active step index changes.
//   onProgressChange — callback, optional. Called when the scroll progress changes.
//   children    — ReactNode, required. Step elements.
//   ...restProps — additional HTML attributes spread onto the <div>.
//
// Accessibility:
//   - aria-label exposes the scroll region (when label provided)
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Steps are the direct child elements; each gets observed

import React, { useEffect, useRef } from "react";

export interface ScrollerBaseProps {
    className?: string;
    /** Accessible label for the scroll region. */
    label?: string;
    /** Trigger position within the viewport (0=top, 0.5=center, 1=bottom). */
    offset?: number;
    /** Called when the active step index changes. */
    onIndexChange?: (index: number) => void;
    /** Called when the overall scroll progress (0..1) changes. */
    onProgressChange?: (progress: number) => void;
    /** Step elements. */
    children: React.ReactNode;
    [key: string]: unknown;
}

export default function ScrollerBase({
    className = "",
    label = undefined,
    offset = 0.5,
    onIndexChange = undefined,
    onProgressChange = undefined,
    children,
    ...restProps
}: ScrollerBaseProps) {
    const ref = useRef<HTMLDivElement>(null);

    // Consumers often pass inline callbacks which update their own state. Keep
    // observers stable across those renders so progress does not feed back.
    const callbacks = useRef({ onIndexChange, onProgressChange });
    useEffect(() => {
        callbacks.current = { onIndexChange, onProgressChange };
    }, [onIndexChange, onProgressChange]);
    const trackSteps = !!onIndexChange;
    const trackProgress = !!onProgressChange;

    useEffect(() => {
        const root = ref.current;
        if (!root || !trackSteps || typeof IntersectionObserver === "undefined") return;
        let active = true;
        const triggerFromTop = `${(offset * 100).toFixed(2)}%`;
        const observer = new IntersectionObserver(
            (entries) => {
                if (!active) return;
                const steps = Array.from(root.children);
                for (const entry of entries) {
                    if (!entry.isIntersecting) continue;
                    const index = steps.indexOf(entry.target);
                    if (index !== -1) callbacks.current.onIndexChange?.(index);
                }
            },
            {
                rootMargin: `-${triggerFromTop} 0px -${(100 - offset * 100).toFixed(2)}% 0px`,
                threshold: 0,
            },
        );
        for (const step of root.children) observer.observe(step);
        const changes = new MutationObserver((records) => {
            for (const record of records) {
                for (const node of record.removedNodes) {
                    if (node.nodeType === Node.ELEMENT_NODE) observer.unobserve(node as Element);
                }
                for (const node of record.addedNodes) {
                    if (node.nodeType === Node.ELEMENT_NODE && node.parentElement === root)
                        observer.observe(node as Element);
                }
            }
        });
        changes.observe(root, { childList: true });
        return () => {
            active = false;
            changes.disconnect();
            observer.disconnect();
        };
    }, [offset, trackSteps]);

    useEffect(() => {
        const root = ref.current;
        if (!root || !trackProgress) return;
        let active = true;
        const onScroll = () => {
            if (!active) return;
            const rect = root.getBoundingClientRect();
            const winH = window.innerHeight || 1;
            const progress = (winH - rect.top) / (rect.height + winH);
            callbacks.current.onProgressChange?.(Math.max(0, Math.min(1, progress)));
        };
        const size =
            typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(onScroll);
        size?.observe(root);
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        onScroll();
        return () => {
            active = false;
            size?.disconnect();
            window.removeEventListener("resize", onScroll);
            window.removeEventListener("scroll", onScroll);
        };
    }, [trackProgress]);

    return (
        <div
            ref={ref}
            className={`scroller-base ${className}`}
            role={label ? "group" : undefined}
            aria-label={label}
            {...restProps}
        >
            {children}
        </div>
    );
}
