// NestList component
//
// One level of a NestNav.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, optional. Accessible name of this level.
//   children — required.
//   ...restProps — spread onto the <ol>.

import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { withDefaults } from "./defaults";

export interface NestListProps {
    class?: string;
    /** Accessible name of this level. */
    label?: string;
    children: JSX.Element;
    [key: string]: unknown;
}

export default function NestList(props: NestListProps) {
    const p = withDefaults({ class: "" as const }, props);
    const restProps = omit(p, "class", "label", "children");
    return (
        <ol
            class={`nest-list ${p.class}`}
            aria-label={p.label}
            {...restProps}
        >
            {p.children}
        </ol>
    );
}
