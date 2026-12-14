// Loading component
//
// A loading indicator with status role.
//
// Props:
//   class — string, optional. CSS class name.
//   label    — string, optional. Accessible label via aria-label.
//   children — JSX.Element, required. Component content.
//   ...restProps — additional HTML attributes spread onto the <div>.
//
// Accessibility:
//   - role='status' on the wrapper
//   - aria-label exposes a screen-reader name when label is provided
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//
// References:
//   - HTML div element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/div

import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { withDefaults } from "./defaults";
import { attr } from "./attr";
export interface LoadingProps {
    class?: string;
    /** aria-live politeness: "polite" (default), or "assertive" or "off". */
    live?: "assertive" | "polite" | "off";
    /** aria-atomic: true reads the whole region on a change, false only what changed; unset leaves it out. */
    atomic?: boolean;
    /** Optional accessible label set on aria-label. */
    label?: string;
    /** Component content. */
    children: JSX.Element;
    [key: string]: unknown;
}

export default function Loading(props: LoadingProps) {
    const p = withDefaults({ class: "" as const, live: "polite" as const }, props);
    const restProps = omit(p, "class", "atomic", "live", "label", "children");
    return (
        <div
            class={`loading ${p.class}`}
            role="status"
            aria-live={p.live}
            aria-atomic={attr(p.atomic)}
            aria-label={p.label}
            {...restProps}
        >
            {p.children}
        </div>
    );
}
