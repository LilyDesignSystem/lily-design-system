// GanttTableTr component
//
// A single row within a GanttTable grid. Renders as a <tr> containing
// GanttTableTD cells for each time period and task header cells.
// Used inside GanttTableThead, GanttTableTbody, or GanttTableTfoot.
//
// Props:
//   class — string, optional. CSS class name.
//   children — JSX.Element, required. GanttTableTD cells and header cells for this row.
//   ...restProps — additional HTML attributes spread onto the <tr>.
//
// Syntax:
//   <GanttTableTr>
//     <th>Design</th>
//     <GanttTableTD active>---</GanttTableTD>
//     <GanttTableTD />
//   </GanttTableTr>
//
// Examples:
//
//   <GanttTableTr>
//     <th>Development</th>
//     <GanttTableTD />
//     <GanttTableTD active>---</GanttTableTD>
//     <GanttTableTD active>---</GanttTableTD>
//   </GanttTableTr>
//
//
//   <GanttTableTr>
//     <th>Task</th><th>Week 1</th><th>Week 2</th><th>Week 3</th>
//   </GanttTableTr>
//
// Keyboard:
//   None built-in — keyboard navigation is handled at the GanttTable grid level.
//
// Accessibility:
//   - <tr> has implicit role="row" within the grid (no explicit role needed)
//
// Internationalization:
//   - All cell content comes through children prop; no hardcoded strings
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Must be used inside a GanttTable component (which provides the <table>)
//   - No internal state — purely a structural wrapper
//
// References:
//   - WAI-ARIA Grid Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/grid/

import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { withDefaults } from "./defaults";
export interface GanttTableTrProps {
    class?: string;
    /** GanttTableTD cells and header cells for this row. */
    children: JSX.Element;
    [key: string]: unknown;
}

export default function GanttTableTr(props: GanttTableTrProps) {
    const p = withDefaults({ class: "" as const }, props);
    const restProps = omit(p, "class", "children");
    return (
        <tr
            class={`gantt-table-tr ${p.class}`}
            {...restProps}
        >
            {p.children}
        </tr>
    );
}
