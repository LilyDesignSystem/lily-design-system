// DrillBackButton component
//
// Goes one level up. Hidden in the top level.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, optional. Accessible name, when the visible words do not say where it goes.
//   children — required.
//   ...restProps — spread onto the <button>.

import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { withDefaults } from "./defaults";

export interface DrillBackButtonProps {
    class?: string;
    /** Accessible name, when the visible words do not say where it goes. */
    label?: string;
    children: JSX.Element;
    [key: string]: unknown;
}

export default function DrillBackButton(props: DrillBackButtonProps) {
    const p = withDefaults({ class: "" as const }, props);
    const restProps = omit(p, "class", "label", "children");
    return (
        <button
            type="button"
            class={`drill-back-button ${p.class}`}
            aria-label={p.label}
            {...restProps}
        >
            {p.children}
        </button>
    );
}
