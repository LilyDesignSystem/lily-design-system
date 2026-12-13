// KanbanTableTD component
//
// A single cell within a KanbanTableRow, rendered as a <td> with role="gridcell".
// Represents a task card or content area within a workflow column. Supports an
// optional accessible label for screen reader identification.
//
// Props:
//   class — string, optional. CSS class name.
//   active — boolean, optional. Marks the cell as the roving tab stop.
//   label — string, optional. Accessible name for the cell via aria-label.
//   children — JSX.Element, optional. Cell content such as task cards or text.
//   ...restProps — additional HTML attributes spread onto the <td>.
//
// Syntax:
//   <KanbanTableTD>Task content</KanbanTableTD>
//   <KanbanTableTD active label="Design task">...</KanbanTableTD>
//
// Examples:
//   <KanbanTableRow>
//     <KanbanTableTD label="Fix login bug">Fix login bug</KanbanTableTD>
//     <KanbanTableTD />
//     <KanbanTableTD />
//   </KanbanTableRow>
//
// Keyboard:
//   None built-in — keyboard navigation handled at the KanbanTable grid level.
//
// Accessibility:
//   - role="gridcell" identifies the cell as part of a grid
//   - `active` is the roving tab stop only: it never sets aria-selected, because focus is not selection (a grid with real selection passes aria-selected itself)
//   - tabindex enables roving tabindex (0 when active, -1 otherwise)
//   - aria-label optionally provides an accessible name for the cell
//
// Internationalization:
//   - Cell content comes through children prop; no hardcoded strings
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Must be used inside a KanbanTableRow
//   - Children are optional — empty cells represent empty workflow slots
//
// References:
//   - WAI-ARIA Grid Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/grid/

import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { withDefaults } from "./defaults";
export interface KanbanTableTDProps {
    class?: string;
    /** Marks the cell as the roving tab stop (tabindex="0"). Never sets aria-selected. */
    active?: boolean;
    /** Accessible name for the cell. */
    label?: string;
    /** Cell content such as task cards or text. */
    children?: JSX.Element;
    [key: string]: unknown;
}

export default function KanbanTableTD(props: KanbanTableTDProps) {
    const p = withDefaults({ class: "" as const, active: false }, props);
    const restProps = omit(p, "class", "active", "label", "children");
    return (
        <td
            class={`kanban-table-td ${p.class}`}
            role="gridcell"
            tabindex={p.active ? 0 : -1}
            aria-label={p.label}
            {...restProps}
        >
            {p.children && <>{p.children}</>}
        </td>
    );
}
