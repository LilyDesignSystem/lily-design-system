// DrillList component
//
// One level of a DrillNav.
//
// Props:
//   className -- string, optional. CSS class name.
//   label     -- string, optional. Accessible name of this level.
//   children  -- ReactNode, required.
//   ...restProps -- spread onto the <ol>.

import React from "react";

export interface DrillListProps {
    className?: string;
    /** Accessible name of this level. */
    label?: string;
    children: React.ReactNode;
    [key: string]: unknown;
}

export default function DrillList({
    className = "",
    label = undefined,
    children,
    ...restProps
}: DrillListProps) {
    return (
        <ol
            className={`drill-list ${className}`}
            aria-label={label}
            {...restProps}
        >
            {children}
        </ol>
    );
}
