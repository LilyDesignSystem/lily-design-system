// DrillBackButton component
//
// Goes one level up. Hidden in the top level.
//
// Props:
//   className -- string, optional. CSS class name.
//   label     -- string, optional. Accessible name, when the visible words do not say where it goes.
//   children  -- ReactNode, required.
//   ...restProps -- spread onto the <button>.

import React from "react";

export interface DrillBackButtonProps {
    className?: string;
    /** Accessible name, when the visible words do not say where it goes. */
    label?: string;
    children: React.ReactNode;
    [key: string]: unknown;
}

export default function DrillBackButton({
    className = "",
    label = undefined,
    children,
    ...restProps
}: DrillBackButtonProps) {
    return (
        <button
            type="button"
            className={`drill-back-button ${className}`}
            aria-label={label}
            {...restProps}
        >
            {children}
        </button>
    );
}
