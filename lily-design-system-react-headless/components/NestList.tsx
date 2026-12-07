// NestList component
//
// One level of a NestNav.
//
// Props:
//   className -- string, optional. CSS class name.
//   label     -- string, optional. Accessible name of this level.
//   children  -- ReactNode, required.
//   ...restProps -- spread onto the <ol>.

import React from "react";

export interface NestListProps {
    className?: string;
    /** Accessible name of this level. */
    label?: string;
    children: React.ReactNode;
    [key: string]: unknown;
}

export default function NestList({
    className = "",
    label = undefined,
    children,
    ...restProps
}: NestListProps) {
    return (
        <ol
            className={`nest-list ${className}`}
            aria-label={label}
            {...restProps}
        >
            {children}
        </ol>
    );
}
