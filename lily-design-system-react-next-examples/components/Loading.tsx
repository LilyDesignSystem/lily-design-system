// Loading component
//
// A loading indicator with status role.
//
// Props:
//   className — string, optional. CSS class name.
//   label    — string, optional. Accessible label via aria-label.
//   children — ReactNode, required. Component content.
//   ...restProps — additional HTML attributes spread onto the <div>.
//
// Accessibility:
//   - role='status' on the wrapper
//   - aria-label exposes a screen-reader name when label is provided
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//
// References:
//   - HTML div element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/div

import React from "react";

export interface LoadingProps {
    className?: string;
    /** aria-live politeness: "polite" (default), or "assertive" or "off". */
    live?: "assertive" | "polite" | "off";
    /** aria-atomic: true reads the whole region on a change, false only what changed; unset leaves it out. */
    atomic?: boolean;
    /** Optional accessible label set on aria-label. */
    label?: string;
    /** Component content. */
    children: React.ReactNode;
    [key: string]: unknown;
}

export default function Loading({
    className = "",
    live = "polite",
    atomic = undefined,
    label = undefined,
    children,
    ...restProps
}: LoadingProps) {
    return (
        <div
            className={`loading ${className}`}
            role="status"
            aria-live={live}
            aria-atomic={atomic === undefined ? undefined : atomic ? "true" : "false"}
            aria-label={label}
            {...restProps}
        >
            {children}
        </div>
    );
}
