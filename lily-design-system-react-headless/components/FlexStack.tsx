// FlexStack component
//
// A headless flex layout container for vertical or horizontal stacking of
// children with a consistent gap. Accepts optional align-items and
// justify-content values for fine alignment.
//
// Props:
//   className — string, optional. CSS class name.
//   direction — "row" | "column", default "column".
//   gap       — string, default "1rem". CSS gap value.
//   align     — string, optional. align-items value.
//   justify   — string, optional. justify-content value.
//   inlineStyle — boolean, default true. When false, no style attribute is written: the layout is exposed as
//             data-direction, data-gap, data-align and data-justify for the consumer's own stylesheet, so the
//             component renders under a Content Security Policy without 'unsafe-inline' styles.
//   children  — ReactNode, required. Items to stack.
//   ...restProps — additional HTML attributes spread onto the <div>.
//
// Syntax:
//   <FlexStack direction="row" gap="0.5rem">…</FlexStack>
//
// Examples:
//
//   <FlexStack>
//     <p>Vertically stacked items.</p>
//     <p>With 1rem gap.</p>
//   </FlexStack>
//
//
//   <FlexStack direction="row" gap="1rem" align="center" justify="space-between">
//     <span>Left</span>
//     <span>Right</span>
//   </FlexStack>
//
// Keyboard: None — layout container.
//
// Accessibility:
//   - Purely structural; no ARIA role
//
// Internationalization:
//   - No user-facing strings
//
// Claude rules:
//   - Headless: only inline style is the functional flex layout
//   - inlineStyle={false}: no style attribute at all; the same values go to data-* attributes instead
//
// References:
//   - CSS Flexbox: https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_flexible_box_layout

import React from "react";

export interface FlexStackProps {
    className?: string;
    /** Flex direction */
    direction?: "row" | "column";
    /** Gap between items (CSS value) */
    gap?: string;
    /** align-items value */
    align?: string;
    /** justify-content value */
    justify?: string;
    /** false: write no style attribute; expose the layout as data-* for the consumer's stylesheet (strict CSP) */
    inlineStyle?: boolean;
    /** Items to stack */
    children: React.ReactNode;
    [key: string]: unknown;
}

export default function FlexStack({
    className = "",
    direction = "column",
    gap = "1rem",
    align = undefined,
    justify = undefined,
    inlineStyle = true,
    children,
    ...restProps
}: FlexStackProps) {
    const style: React.CSSProperties = {
        display: "flex",
        flexDirection: direction,
        gap,
    };
    if (align !== undefined) style.alignItems = align;
    if (justify !== undefined) style.justifyContent = justify;
    return (
        <div
            className={`flex-stack ${className}`}
            data-direction={direction}
            data-gap={inlineStyle ? undefined : gap}
            data-align={inlineStyle ? undefined : align || undefined}
            data-justify={inlineStyle ? undefined : justify || undefined}
            style={inlineStyle ? style : undefined}
            {...restProps}
        >
            {children}
        </div>
    );
}
