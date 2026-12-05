// DrillListItem component
//
// One row of a DrillList: a link, a DrillBackButton, or a DrillButton and the DrillList it opens.
//
// Props:
//   className -- string, optional. CSS class name.
//   value     -- string, optional. The row's name in the path; a name is generated without one.
//   children  -- ReactNode, required.
//   ...restProps -- spread onto the <li>.

import React from "react";

export interface DrillListItemProps {
    className?: string;
    /** The row's name in the path; a name is generated without one. */
    value?: string;
    children: React.ReactNode;
    [key: string]: unknown;
}

export default function DrillListItem({
    className = "",
    value = undefined,
    children,
    ...restProps
}: DrillListItemProps) {
    return (
        <li
            className={`drill-list-item ${className}`}
            data-value={value}
            {...restProps}
        >
            {children}
        </li>
    );
}
