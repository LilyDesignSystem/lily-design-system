// KanbanTableTH component
//
// A column header cell within a KanbanTable, rendered as a <th> element.
// Used inside a <KanbanTableRow> within <KanbanTableHead> to label each
// workflow stage column.
//
// Props:
//   class — string, optional. CSS class name.
//   colSpan — number, optional. Number of columns this header cell spans.
//   rowSpan — number, optional. Number of rows this header cell spans.
//   scope — "col" | "row" | "colgroup" | "rowgroup", default "col". Header scope.
//   children — JSX.Element, optional. Header cell content.
//   ...restProps — additional HTML attributes spread onto the <th>.
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Must be used inside a <tr> within a KanbanTable
//
// References:
//   - HTML th element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/th

import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { withDefaults } from "./defaults";
import { nextSortDirection, type SortDirection } from "./table-sort";
export interface KanbanTableTHProps {
    class?: string;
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
    children?: JSX.Element;
    [key: string]: unknown;
}

export default function KanbanTableTH(props: KanbanTableTHProps) {
    const p = withDefaults({ class: "" as const, scope: "col" as const }, props);
    const restProps = omit(
        p,
        "class",
        "colSpan",
        "rowSpan",
        "scope",
        "children",
        "sort",
        "sortOrder",
        "onSort",
    );
    return (
        <th
            class={`kanban-table-th ${p.class}`}
            scope={p.scope}
            colspan={p.colSpan || undefined}
            rowspan={p.rowSpan || undefined}
            aria-sort={p.sort ?? (p.onSort ? "none" : undefined)}
            data-sort-order={p.sortOrder}
            {...restProps}
        >
            {p.onSort ? (
                <button
                    type="button"
                    class="kanban-table-th-sort-button"
                    onClick={() => p.onSort!(nextSortDirection(p.sort))}
                >
                    {p.children}
                </button>
            ) : (
                p.children
            )}
        </th>
    );
}
