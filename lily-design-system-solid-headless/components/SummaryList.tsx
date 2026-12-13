// SummaryList component
//
// A headless summary list that renders a semantic <dl> (description list)
// element for presenting key-value pairs or summary information. Commonly
// used for order summaries, account settings, form review data, or any
// context requiring term-description pairs. The consumer provides content
// through the children prop, typically <dt>/<dd> pairs or SummaryListItem components.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, required. Accessible label for the description list via aria-label.
//   children — JSX.Element, required. List content, typically <dt>/<dd> pairs.
//   ...restProps — additional HTML attributes spread onto the <dl>.
//
// Syntax:
//   <SummaryList label="Order summary">...</SummaryList>
//
// Examples:
//
//   <SummaryList label="Order summary">
//     <dt>Product</dt><dd>Widget</dd>
//     <dt>Quantity</dt><dd>3</dd>
//     <dt>Total</dt><dd>$29.97</dd>
//   </SummaryList>
//
// Keyboard:
//   - None -- passive informational display, not interactive
//
// Accessibility:
//   - Semantic <dl> element provides description list semantics
//   - aria-label on the dl provides screen reader context
//   - Screen readers announce the list and its term-description pairs
//
// Internationalization:
//   - The label prop externalizes the accessible label string
//   - The children prop allows localized content
//   - No hardcoded strings in the component
//
// Claude rules:
//   - Headless: no CSS, no styles -- consumer provides all styling
//   - Reads props through withDefaults, so they stay reactive
//
// References:
//   - MDN dl element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dl
//   - WAI-ARIA landmark regions: https://www.w3.org/WAI/ARIA/apd/practices/landmark-regions/

import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { withDefaults } from "./defaults";
export interface SummaryListProps {
    class?: string;
    /** Accessible label for the description list */
    label: string;
    /** The list content, typically dt/dd element pairs */
    children: JSX.Element;
    [key: string]: unknown;
}

export default function SummaryList(props: SummaryListProps) {
    const p = withDefaults({ class: "" as const }, props);
    const restProps = omit(p, "class", "label", "children");
    return (
        <dl
            class={`summary-list ${p.class}`}
            aria-label={p.label}
            {...restProps}
        >
            {p.children}
        </dl>
    );
}
