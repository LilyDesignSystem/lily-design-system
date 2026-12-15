// Table component
//
// A headless table that renders a semantic <table> element with an accessible
// label. Used to display structured data in rows and columns for reports,
// schedules, product lists, and dashboards. The consumer provides all table
// content (thead, tbody, tfoot, caption, colgroup, etc.) through the children
// children prop, maintaining full control over table structure and styling.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, required. Accessible label for the table via aria-label.
//   children — JSX.Element, required. Table content including thead, tbody, tfoot, etc.
//   ...restProps — additional HTML attributes spread onto the <table>.
//
// Syntax:
//   <Table label="User accounts">...</Table>
//
// Examples:
//
//   <Table label="User accounts">
//     <thead><tr><th scope="col">Name</th><th scope="col">Email</th></tr></thead>
//     <tbody><tr><td>Alice</td><td>alice@example.com</td></tr></tbody>
//   </Table>
//
// Keyboard:
//   - None directly -- standard table navigation is handled by screen readers
//
// Accessibility:
//   - aria-label provides the accessible name for screen readers
//   - Semantic <table> element conveys tabular data structure
//   - Consumers should use <th scope="col"> for column headers
//   - Consumers should use <th scope="row"> for row headers
//   - Consumers may add <caption> for a visible table title
//
// Internationalization:
//   - The label prop externalizes user-facing text for translation
//   - All content is provided through the children prop
//   - No hardcoded strings in the component
//
// Claude rules:
//   - Headless: no CSS, no styles -- consumer provides all styling
//   - No built-in sorting, filtering, or pagination
//
// References:
//   - WAI-ARIA Table Role: https://www.w3.org/WAI/ARIA/apg/patterns/table/
//   - HTML Table Element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/table

import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { withDefaults } from "./defaults";
export interface TableProps {
    class?: string;
    /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label; tasks.md P85-T6). */
    label?: string;
    /** Table content (thead, tbody, tfoot, caption, colgroup, etc.) */
    children: JSX.Element;
    /** Additional HTML attributes */
    [key: string]: unknown;
}

export default function Table(props: TableProps) {
    const p = withDefaults({ class: "" as const }, props);
    const restProps = omit(p, "class", "label", "children");
    return (
        <table
            class={`table ${p.class}`}
            aria-label={p.label || undefined}
            {...restProps}
        >
            {p.children}
        </table>
    );
}
