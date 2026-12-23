// SegmentGroup component
//
// A radio group with one tab stop. Arrow keys move focus, select an enabled
// segment and click it so the application can follow the change. If the
// selection becomes unavailable, Tab enters at the first available segment.
//
// References:
//   - WAI-ARIA Radio Group Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/radio/

import React, { useLayoutEffect, useRef } from "react";
import { attachRadioGroup, syncTabStops } from "./widget-keys";
import { warnMissingName } from "./dev-warning";

export interface SegmentGroupProps {
    className?: string;
    /** Accessible label. */
    label: string;
    /** Segment elements. */
    children: React.ReactNode;
    [key: string]: unknown;
}

export default function SegmentGroup({
    className = "",
    label,
    children,
    ...restProps
}: SegmentGroupProps) {
    warnMissingName("SegmentGroup", label, restProps["aria-label"], restProps["aria-labelledby"]);
    const rootRef = useRef<HTMLDivElement>(null);
    useLayoutEffect(() => attachRadioGroup(rootRef.current!), []);
    useLayoutEffect(() => {
        syncTabStops(rootRef.current!, "radio");
    });

    return (
        <div
            className={`segment-group ${className}`}
            ref={rootRef}
            role="radiogroup"
            aria-label={label}
            {...restProps}
        >
            {children}
        </div>
    );
}
