// ContentsNav component
//
// A headless navigation landmark for a table of contents. Renders a semantic
// <nav> element with an accessible label. Designed to wrap a ContentsList and
// ContentsListItem children. Commonly used at the top of documentation pages,
// articles, or forms with multiple sections.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, required. Accessible name for the navigation landmark (e.g., "Contents").
//   children — JSX.Element, required. Typically a ContentsList component.
//   spy — boolean, default false. Scrollspy: mark the link of the section currently in view.
//   offset — number, default 0. Activation line, px below the top of root (a fixed header's height).
//   root — HTMLElement | null, default null (the viewport). A scrolling element other than the viewport.
//   current — string, default "true". The aria-current token set on the active link.
//   onActiveChange — (id: string) => void, optional. Called once per change, with the section id.
//   ...restProps — additional HTML attributes spread onto the <nav>.
//
// Syntax:
//   <ContentsNav label="Contents">
//     <ContentsList>
//       <ContentsListItem><a href="#section">Section</a></ContentsListItem>
//     </ContentsList>
//   </ContentsNav>
//
// Examples:
//
//   <ContentsNav label="On this page">
//     <ContentsList>
//       <ContentsListItem><a href="#introduction">Introduction</a></ContentsListItem>
//       <ContentsListItem><a href="#usage">Usage</a></ContentsListItem>
//       <ContentsListItem><a href="#examples">Examples</a></ContentsListItem>
//     </ContentsList>
//   </ContentsNav>
//
// Scrollspy (spy): the links are the consumer's own <a href="#id"> elements inside the nav. The active
//   section is the last one whose top has passed the activation line; at the bottom of the scroll range
//   the last section is active; before the first section, the first. The active link gets
//   aria-current={current} and data-active; its ancestor <li>s get data-descendant-active. A click makes
//   its link active at once and holds it until the scroll settles. Lily never animates or moves focus.
//
// Keyboard:
//   - None — passive navigation container; keyboard navigation handled by anchor links within items
//
// Accessibility:
//   - aria-label on <nav> provides an accessible name, distinguishing it from other nav regions
//
// Internationalization:
//   - The label prop provides the accessible name; no hardcoded strings
//   - All link text is provided by consumers through children
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Compound component: parent container for ContentsList and ContentsListItem children
//
// References:
//   - WAI-ARIA Navigation Landmark: https://www.w3.org/WAI/ARIA/apd/practices/landmark-regions/
//   - MDN nav element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/nav

import type { JSX } from "@solidjs/web";
import { omit, createEffect, untrack } from "solid-js";
import { followed } from "./followed";
import { withDefaults } from "./defaults";
export interface ContentsNavProps {
    class?: string;
    /** Accessible label */
    label?: string;
    /** The component content */
    children?: JSX.Element;
    /** Scrollspy: mark the link of the section currently in view. */
    spy?: boolean;
    /** Activation line, px below the top of `root`; set to a fixed header's height. */
    offset?: number;
    /** A scrolling element other than the viewport. */
    root?: HTMLElement | null;
    /** The aria-current token set on the active link. */
    current?: string;
    /** Called once per change, with the section id. */
    onActiveChange?: (id: string) => void;
    [key: string]: unknown;
}

import { startScrollspy } from "./contents-nav-spy";
export {
    activeSectionIndex,
    contentsLinkId,
    contentsLinks,
    contentsTarget,
    startScrollspy,
    type ScrollspyOptions,
} from "./contents-nav-spy";

export default function ContentsNav(props: ContentsNavProps) {
    const p = withDefaults(
        { class: "" as const, spy: false, offset: 0, root: null, current: "true" as const },
        props,
    );
    const restProps = omit(
        p,
        "class",
        "label",
        "children",
        "spy",
        "offset",
        "root",
        "current",
        "onActiveChange",
    );
    const navRef: { current: HTMLElement | null | null } = { current: null };
    // The callback may change on every render; the p.spy must not restart for it.
    const onChangeRef = {
        get current() {
            return p.onActiveChange;
        },
    };

    createEffect(
        followed(() => [p.spy, p.offset, p.root, p.current]),
        () =>
            untrack(() => {
                if (!p.spy || !navRef.current) return;
                return startScrollspy(navRef.current, {
                    offset: p.offset,
                    root: p.root,
                    current: p.current,
                    onChange: (id) => onChangeRef.current?.(id),
                });
            }),
    );

    return (
        <nav
            ref={(el) => (navRef.current = el)}
            class={`contents-nav ${p.class}`}
            aria-label={p.label}
            {...restProps}
        >
            {p.children}
        </nav>
    );
}
