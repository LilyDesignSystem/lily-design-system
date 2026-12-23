// HorizontalScroller component
//
// A horizontally scrollable region. Renders a <div role="region"> with
// tabindex=0 so keyboard users can focus the area, and handles ArrowLeft /
// ArrowRight to scroll horizontally inside it. Pointer / touch scrolling
// is left to the browser's native overflow behaviour (which the consumer
// enables via overflow-x: auto in CSS).
//
// Props:
//   className — string, optional. CSS class name.
//   label    — string, required. Accessible label for the scrollable region.
//   step     — number, default 100. Pixels to scroll per Arrow key press.
//   children — ReactNode, required. Horizontally arranged content.
//   ...restProps — additional HTML attributes spread onto the <div>.
//
// Accessibility:
//   - role="region" + aria-label exposes the area as a labelled landmark
//   - tabindex=0 makes the scroll container focusable for keyboard users
//   - Arrow keys scroll horizontally for users who can't drag
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//     (overflow-x: auto + a flex/inline-flex track inside)

import { scrollHorizontal } from "./horizontal-scroll";
import React from "react";
import { warnMissingName } from "./dev-warning";

export interface HorizontalScrollerProps {
    className?: string;
    /** Accessible label for the scrollable region. */
    label: string;
    /** Pixels to scroll per Arrow key press. */
    step?: number;
    onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>;
    /** Horizontally arranged content. */
    children: React.ReactNode;
    [key: string]: unknown;
}

export default function HorizontalScroller({
    className = "",
    label,
    step = 100,
    children,
    onKeyDown,
    ...restProps
}: HorizontalScrollerProps) {
    warnMissingName(
        "HorizontalScroller",
        label,
        restProps["aria-label"],
        restProps["aria-labelledby"],
    );
    return (
        <div
            className={`horizontal-scroller ${className}`}
            role="region"
            aria-label={label}
            tabIndex={0}
            {...restProps}
            onKeyDown={(event) => {
                onKeyDown?.(event);
                scrollHorizontal(event.currentTarget, event.nativeEvent, step);
            }}
        >
            {children}
        </div>
    );
}
