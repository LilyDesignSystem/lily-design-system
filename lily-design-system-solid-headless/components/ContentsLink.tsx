// ContentsLink component
//
// One table of contents link. Renders as a semantic <a> element with
// optional aria-label override for descriptive screen reader text.
//
// Props:
//   class — string, optional. CSS class name.
//   href     — string, required. The URL to navigate to.
//   label    — string, optional. Accessible label override via aria-label.
//   children — JSX.Element, required. The link content.
//   ...restProps — additional HTML attributes spread onto <a>.
//
// Keyboard:
//   - Tab: Focus the link (native browser behavior)
//   - Enter: Activate the link (native browser behavior)
//
// Accessibility:
//   - Implicit link role from the <a> element
//   - aria-label provides a screen-reader override when the visible text is brief
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Always require href; do not render <a> without href
//
// References:
//   - HTML a element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a

import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { withDefaults } from "./defaults";
import { attr } from "./attr";
export interface ContentsLinkProps {
    class?: string;
    /** The URL to navigate to. */
    href: string;
    /** Accessible label override for screen readers. */
    label?: string;
    /** Tasks (or items) to show a count for; sets data-count on the link (and data-complete when 0). */
    count?: number;
    /** Visible, localised count text (e.g. "3 to do"), rendered inside the link after the text. */
    countLabel?: string;
    /** The link content. */
    children: JSX.Element;
    [key: string]: unknown;
}

export default function ContentsLink(props: ContentsLinkProps) {
    const p = withDefaults({ class: "" as const }, props);
    const restProps = omit(p, "class", "href", "label", "count", "countLabel", "children");
    return (
        <a
            class={`contents-link ${p.class}`}
            href={p.href}
            aria-label={p.label}
            data-count={attr(p.count)}
            data-complete={attr(p.count === 0 ? "" : undefined)}
            {...restProps}
        >
            {p.children}
            {p.countLabel ? <span class="contents-link-count">{p.countLabel}</span> : null}
        </a>
    );
}
