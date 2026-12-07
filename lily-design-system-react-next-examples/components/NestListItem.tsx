// NestListItem component
//
// One row of a NestList: a link, a NestBackButton, or a NestButton and the NestList it opens.
//
// Props:
//   className -- string, optional. CSS class name.
//   value     -- string, optional. The row's name in the path; a name is generated without one.
//   children  -- ReactNode, required.
//   ...restProps -- spread onto the <li>.

import React from "react";

export interface NestListItemProps {
    className?: string;
    /** The row's name in the path; a name is generated without one. */
    value?: string;
    children: React.ReactNode;
    [key: string]: unknown;
}

export default function NestListItem({
    className = "",
    value = undefined,
    children,
    ...restProps
}: NestListItemProps) {
    return (
        <li
            className={`nest-list-item ${className}`}
            data-value={value}
            {...restProps}
        >
            {children}
        </li>
    );
}
