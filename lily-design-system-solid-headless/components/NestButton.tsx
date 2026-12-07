// NestButton component
//
// Opens the NestList in its row; NestNav sets aria-expanded and aria-controls.
//
// Props:
//   class — string, optional. CSS class name.
//   children — required.
//   ...restProps — spread onto the <button>.

import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { withDefaults } from "./defaults";

export interface NestButtonProps {
    class?: string;
    children: JSX.Element;
    [key: string]: unknown;
}

export default function NestButton(props: NestButtonProps) {
    const p = withDefaults({ class: "" as const }, props);
    const restProps = omit(p, "class", "children");
    return (
        <button
            type="button"
            class={`nest-button ${p.class}`}
            {...restProps}
        >
            {p.children}
        </button>
    );
}
