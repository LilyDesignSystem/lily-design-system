// GanttTableTfoot component
//
// The footer section of a GanttTable, rendered as a <tfoot> element.
// Contains GanttTableTr elements with summary or aggregate data cells.
//
// Props:
//   class — string, optional. CSS class name.
//   children — JSX.Element, required. GanttTableTr elements with footer cells.
//   ...restProps — additional HTML attributes spread onto the <tfoot>.
//
// Syntax:
//   <GanttTableTfoot>
//     <GanttTableTr>
//       <GanttTableTD>Total: 12 tasks</GanttTableTD>
//     </GanttTableTr>
//   </GanttTableTfoot>
//
// Keyboard:
//   None built-in — keyboard navigation handled at the GanttTable grid level.
//
// Accessibility:
//   - <tfoot> provides structural footer semantics for the table
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Must be used inside a GanttTable
//   - No internal state — purely a structural wrapper
//
// References:
//   - HTML tfoot element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/tfoot

import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { withDefaults } from "./defaults";
export interface GanttTableTfootProps {
    class?: string;
    /** GanttTableTr elements with footer cells. */
    children: JSX.Element;
    [key: string]: unknown;
}

export default function GanttTableTfoot(props: GanttTableTfootProps) {
    const p = withDefaults({ class: "" as const }, props);
    const restProps = omit(p, "class", "children");
    return (
        <tfoot
            class={`gantt-table-tfoot ${p.class}`}
            {...restProps}
        >
            {p.children}
        </tfoot>
    );
}
