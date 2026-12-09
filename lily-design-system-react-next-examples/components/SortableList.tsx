// SortableList component (React)
//
// an ordered list the person can reorder with move up and move down buttons, without dragging. An <ol> named by label, holding SortableListItem children; the consumer owns the order. See
// components/sortable-list/AGENTS.md.

import React from "react";
import { warnMissingName } from "./dev-warning";

export interface SortableListProps {
    className?: string;
    /** The list's name. */
    label: string;
    /** The SortableListItem children, in order. */
    children?: React.ReactNode;
    [key: string]: unknown;
}

export default function SortableList({
    className = "",
    label,
    children,
    ...restProps
}: SortableListProps) {
    warnMissingName("SortableList", label, restProps["aria-label"], restProps["aria-labelledby"]);
    return (
        <ol
            className={`sortable-list ${className}`}
            aria-label={label}
            {...restProps}
        >
            {children}
        </ol>
    );
}
