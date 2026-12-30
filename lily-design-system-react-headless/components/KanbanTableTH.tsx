// KanbanTableTH component
//
// A column header cell within a KanbanTable, rendered as a <th> element.
// Used inside a <KanbanTableRow> within <KanbanTableHead> to label each
// workflow stage column.
//
// Props:
//   className — string, optional. CSS class name.
//   colSpan — number, optional. Number of columns this header cell spans.
//   rowSpan — number, optional. Number of rows this header cell spans.
//   scope — "col" | "row" | "colgroup" | "rowgroup", default "col". Header scope.
//   children — ReactNode, optional. Header cell content.
//   ...restProps — additional HTML attributes spread onto the <th>.
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Must be used inside a <tr> within a KanbanTable
//
// References:
//   - HTML th element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/th

import React from "react";
import { nextSortDirection, type SortDirection } from "./table-sort";

export interface KanbanTableTHProps {
    className?: string;
    /** Number of columns this header cell spans. */
    colSpan?: number;
    /** Number of rows this header cell spans. */
    rowSpan?: number;
    /** Header scope. */
    scope?: "col" | "row" | "colgroup" | "rowgroup";
    /** How the column is sorted now; sets `aria-sort`. */
    sort?: SortDirection;
    /** Place in a multi-column sort, 1 first; sets `data-sort-order`. */
    sortOrder?: number;
    /** Makes the header a button; called with the direction asked for. Reorder your rows and pass it back as `sort`. */
    onSort?: (next: SortDirection) => void;
    /** Header cell content. */
    children?: React.ReactNode;
    [key: string]: unknown;
}

export default function KanbanTableTH({
    className = "",
    colSpan,
    rowSpan,
    scope = "col",
    sort,
    sortOrder,
    onSort,
    children,
    ...restProps
}: KanbanTableTHProps) {
    return (
        <th
            className={`kanban-table-th ${className}`}
            scope={scope}
            colSpan={colSpan || undefined}
            rowSpan={rowSpan || undefined}
            aria-sort={sort ?? (onSort ? "none" : undefined)}
            data-sort-order={sortOrder}
            {...restProps}
        >
            {onSort ? (
                <button
                    type="button"
                    className="kanban-table-th-sort-button"
                    onClick={() => onSort(nextSortDirection(sort))}
                >
                    {children}
                </button>
            ) : (
                children
            )}
        </th>
    );
}
