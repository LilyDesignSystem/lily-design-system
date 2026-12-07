// NestListItem component
//
// One row of a NestList: a link, a NestBackButton, or a NestButton and the NestList it opens.
//
// Props:
//   class — string, optional. CSS class name.
//   value — string, optional. The row's name in the path; a name is generated without one.
//   children — required.
//   ...restProps — spread onto the <li>.

import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { withDefaults } from "./defaults";

export interface NestListItemProps {
    class?: string;
    /** The row's name in the path; a name is generated without one. */
    value?: string;
    children: JSX.Element;
    [key: string]: unknown;
}

export default function NestListItem(props: NestListItemProps) {
    const p = withDefaults({ class: "" as const }, props);
    const restProps = omit(p, "class", "value", "children");
    return (
        <li
            class={`nest-list-item ${p.class}`}
            data-value={p.value}
            {...restProps}
        >
            {p.children}
        </li>
    );
}
