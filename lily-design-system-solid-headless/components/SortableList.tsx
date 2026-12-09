// SortableList component (Solid)
//
// an ordered list the person can reorder with move up and move down buttons, without dragging. An <ol> named by label, holding SortableListItem children; the consumer owns the order. See
// components/sortable-list/AGENTS.md.

import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { withDefaults } from "./defaults";
import { warnMissingName } from "./dev-warning";

export interface SortableListProps {
    class?: string;
    /** The list's name. */
    label: string;
    /** The SortableListItem children, in order. */
    children?: JSX.Element;
    [key: string]: unknown;
}

export default function SortableList(props: SortableListProps) {
    const p = withDefaults({ class: "" as const }, props);
    const restProps = omit(p, "class", "label", "children");
    warnMissingName("SortableList", p.label, p["aria-label"], p["aria-labelledby"]);
    return (
        <ol
            class={`sortable-list ${p.class}`}
            aria-label={p.label}
            {...restProps}
        >
            {p.children}
        </ol>
    );
}
