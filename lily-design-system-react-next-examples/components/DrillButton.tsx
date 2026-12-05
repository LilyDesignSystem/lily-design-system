// DrillButton component
//
// Opens the DrillList in its row; DrillNav sets aria-expanded and aria-controls.
//
// Props:
//   className -- string, optional. CSS class name.
//   children  -- ReactNode, required.
//   ...restProps -- spread onto the <button>.

import React from "react";

export interface DrillButtonProps {
    className?: string;
    children: React.ReactNode;
    [key: string]: unknown;
}

export default function DrillButton({ className = "", children, ...restProps }: DrillButtonProps) {
    return (
        <button
            type="button"
            className={`drill-button ${className}`}
            {...restProps}
        >
            {children}
        </button>
    );
}
