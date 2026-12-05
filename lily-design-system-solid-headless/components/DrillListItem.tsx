// DrillListItem component
//
// One row of a DrillList: a link, a DrillBackButton, or a DrillButton and the DrillList it opens.
//
// Props:
//   class — string, optional. CSS class name.
//   value — string, optional. The row's name in the path; a name is generated without one.
//   children — required.
//   ...restProps — spread onto the <li>.

import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { withDefaults } from "./defaults";

export interface DrillListItemProps {
    class?: string;
    /** The row's name in the path; a name is generated without one. */
    value?: string;
    children: JSX.Element;
    [key: string]: unknown;
}

export default function DrillListItem(props: DrillListItemProps) {
    const p = withDefaults({ class: "" as const }, props);
    const restProps = omit(p, "class", "value", "children");
    return (
        <li
            class={`drill-list-item ${p.class}`}
            data-value={p.value}
            {...restProps}
        >
            {p.children}
        </li>
    );
}
